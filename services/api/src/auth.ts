import { createRemoteJWKSet, jwtVerify } from "jose";
import type { IncomingHttpHeaders } from "node:http";
import { pool } from "./db.js";
import { verifyLocalAccessToken } from "./local-identity.js";
import type { PoolClient } from "pg";

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

const issuer = process.env.JWT_ISSUER;
const audience = process.env.JWT_AUDIENCE;
const jwksUrl = process.env.JWT_JWKS_URL;
const jwks = jwksUrl ? createRemoteJWKSet(new URL(jwksUrl)) : null;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type AuthenticatedUser={ id:string;email:string|null;emailVerified:boolean;ageVerified:boolean;staffSessionId?:string };
/** Always verify real signatures. Being signed in is independent of having passed age review. */
export async function authenticateIdentity(headers: IncomingHttpHeaders): Promise<AuthenticatedUser> {
  const local=process.env.OTP_AUTH_ENABLED==="true";
  if (!local && (!jwks || !issuer || !audience)) throw new ApiError(503, "Identity provider not configured.");
  const authorization = headers.authorization;
  if (!authorization?.startsWith("Bearer ")) throw new ApiError(401, "Authentication required.");
  let userId: string;let email:string|null=null;let emailVerified=false;let staffSessionId:string|undefined;
  try {
    const payload=local
      ? await verifyLocalAccessToken(authorization.slice(7))
      : (await jwtVerify(authorization.slice(7), jwks!, {
          issuer:issuer!,audience:audience!,algorithms:["RS256","ES256"],clockTolerance:5,
        })).payload;
    if (typeof payload.sub !== "string" || !uuid.test(payload.sub)) throw Error("Invalid subject");
    userId = payload.sub;
    email = typeof payload.email === "string" ? payload.email.toLowerCase() : null;
    emailVerified = payload.email_verified === true;
    if(payload.tokea_staff_session!==undefined){
      if(typeof payload.tokea_staff_session!=="string"||!uuid.test(payload.tokea_staff_session))throw Error("Invalid staff session");
      staffSessionId=payload.tokea_staff_session;
    }
  } catch {
    throw new ApiError(401, "Invalid or expired access token.");
  }
  const result = await pool.query<{id:string;age_verified_at:Date|null;is_active:boolean}>(
    "SELECT id, age_verified_at, is_active FROM users WHERE id = $1", [userId],
  );
  const account = result.rows[0];
  if (!account?.is_active) throw new ApiError(403, "Account unavailable.");
  const user={id:account.id,email,emailVerified,ageVerified:!!account.age_verified_at,staffSessionId};
  if(staffSessionId)await requireStaffSession(user);
  return user;
}
/** Use this check on EACH write operation, not only on a button in the phone app. */
export function requireVerifiedAdult(user:AuthenticatedUser) {
  if (!user.ageVerified) throw new ApiError(403, "Age verification required before hosting, joining or chatting.");
}
export async function authenticate(headers:IncomingHttpHeaders):Promise<string>{
  const user=await authenticateIdentity(headers);
  requireVerifiedAdult(user);
  return user.id;
}
/** Check the live Google binding, account and session on every staff request.
 * Transactional callers lock the session/identity/account before sensitive writes.
 */
export async function requireStaffSession(user:AuthenticatedUser,db?:PoolClient){
  if(!user.emailVerified||!user.email||!user.staffSessionId||!uuid.test(user.staffSessionId))
    throw new ApiError(403,"Verified staff Google sign-in required.");
  const result=await (db??pool).query<{id:string}>(
    "SELECT s.id FROM staff_sessions s JOIN staff_google_identities g ON g.user_id=s.user_id "+
    "JOIN users u ON u.id=s.user_id WHERE s.id=$1 AND s.user_id=$2 AND g.email=$3 "+
    "AND g.google_subject=s.google_subject AND u.is_active=true AND s.revoked_at IS NULL "+
    "AND s.expires_at>clock_timestamp()"+(db?" FOR SHARE OF s,g,u":""),
    [user.staffSessionId,user.id,user.email.toLowerCase()]);
  if(!result.rows[0])throw new ApiError(401,"Staff session expired or revoked. Sign in again.");
}
export async function requireAdmin(user:AuthenticatedUser,ownerOnly=false,db?:PoolClient) {
  // Read membership first so transactional writes and membership revocation lock
  // in the same order. Non-members can only accept an invitation.
  if(!user.emailVerified||!user.email||!user.staffSessionId)
    throw new ApiError(403,"Verified staff Google sign-in required.");
  const result=await (db??pool).query<{role:"owner"|"reviewer"}>(
    "SELECT role FROM admin_memberships WHERE user_id=$1"+(db?" FOR SHARE":""),
    [user.id]);
  if(!result.rows[0]||(ownerOnly&&result.rows[0].role!=="owner"))
    throw new ApiError(403,"Administrator access required.");
  await requireStaffSession(user,db);
  return result.rows[0].role;
}
