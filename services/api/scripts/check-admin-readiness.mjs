// Safe local readiness check; prints statuses only (not emails or secrets).
import { access } from "node:fs/promises";
import { resolve } from "node:path";
let db, redirect;
try { db=new URL(process.env.DATABASE_URL); } catch { db=null; }
try { redirect=new URL(process.env.ADMIN_OIDC_REDIRECT_URI||"http://127.0.0.1:4400/admin"); }
catch { redirect=null; }
const localDb=!!db&&["127.0.0.1","localhost"].includes(db.hostname)&&
  /^\/tokea(?:_[a-z0-9_-]+)?$/i.test(db.pathname);
const localRedirect=!!redirect&&redirect.protocol==="http:"&&
  ["127.0.0.1","localhost"].includes(redirect.hostname)&&redirect.pathname==="/admin";
const googleReady=!!process.env.ADMIN_OIDC_CLIENT_ID&&!!process.env.ADMIN_OIDC_CLIENT_SECRET;
let localKey=false;
if(process.env.AUTH_PRIVATE_KEY_FILE){
  try { await access(resolve(process.env.AUTH_PRIVATE_KEY_FILE)); localKey=true; }
  catch { /* Do not print path or key. */ }
}
const authReady=process.env.OTP_AUTH_ENABLED==="true"&&localKey;
console.log("Tokea local age-review admin readiness (private values hidden)");
console.log("Local Tokea PostgreSQL:",localDb?"READY":"MISSING");
console.log("Google OAuth redirect:",localRedirect?"READY":"MISSING");
console.log("Google OAuth credentials:",googleReady?"PRESENT":"MISSING");
console.log("Local JWT signer:",authReady?"READY":"MISSING");
console.log("Identity uploads:",process.env.VERIFICATION_UPLOADS_ENABLED==="true"?
  "ON — do not use real IDs until security/privacy review":"OFF — safe default");
if(localDb){
  const {pool}=await import("../src/db.js");
  try {
    const a=await pool.query("SELECT COUNT(*)::int AS n FROM admin_memberships WHERE role=\'owner\'");
    const b=await pool.query("SELECT COUNT(*)::int AS n FROM admin_memberships a JOIN staff_google_identities g ON g.user_id=a.user_id WHERE a.role=\'owner\' AND g.google_subject IS NOT NULL");
    console.log("Owner role:",a.rows[0]?.n===1?"PREPARED":"NOT BOOTSTRAPPED");
    console.log("Owner Google login:",b.rows[0]?.n>0?"VERIFIED & LINKED":"NOT YET");
  } catch { console.error("Cannot check local admin roles. Check migrations/DB."); process.exitCode=1; }
  finally { await pool.end(); }
}
if(!localDb||!localRedirect||!googleReady||!authReady)process.exitCode=1;
