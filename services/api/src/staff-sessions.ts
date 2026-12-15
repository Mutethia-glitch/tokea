import { pool } from "./db.js";
import { ApiError,requireAdmin,requireStaffSession,type AuthenticatedUser } from "./auth.js";
export async function signOutStaff(user:AuthenticatedUser){
  await requireStaffSession(user);
  const db=await pool.connect();
  try{
    await db.query("BEGIN");
    const r=await db.query("UPDATE staff_sessions SET revoked_at=NOW() WHERE id=$1 AND user_id=$2 AND revoked_at IS NULL RETURNING id",[user.staffSessionId,user.id]);
    if(r.rowCount)await db.query("INSERT INTO staff_security_events(actor_user_id,target_user_id,action) VALUES($1,$1,'sign_out')",[user.id]);
    await db.query("COMMIT");
    return {signedOut:true};
  }catch(e){await db.query("ROLLBACK");throw e;}finally{db.release();}
}
export async function revokeReviewer(actor:AuthenticatedUser,targetId:string){
  await requireAdmin(actor,true);
  if(actor.id===targetId)throw new ApiError(403,"Owner access cannot be revoked here.");
  const db=await pool.connect();
  try{
    await db.query("BEGIN");
    await requireAdmin(actor,true,db);
    const target=await db.query<{email:string}>("SELECT email FROM staff_google_identities WHERE user_id=$1",[targetId]);
    if(!target.rows[0])throw new ApiError(404,"Reviewer not found.");
    await db.query("SELECT pg_advisory_xact_lock(hashtext($1))",[target.rows[0].email]);
    const removed=await db.query("DELETE FROM admin_memberships WHERE user_id=$1 AND role='reviewer' RETURNING user_id",[targetId]);
    if(!removed.rowCount)throw new ApiError(404,"Reviewer not found.");
    await db.query("UPDATE staff_sessions SET revoked_at=NOW() WHERE user_id=$1 AND revoked_at IS NULL",[targetId]);
    await db.query("UPDATE admin_invitations SET expires_at=NOW() WHERE email=$1 AND accepted_at IS NULL AND expires_at>NOW()",[target.rows[0].email]);
    await db.query("INSERT INTO staff_security_events(actor_user_id,target_user_id,action) VALUES($1,$2,'reviewer_revoked')",[actor.id,targetId]);
    await db.query("COMMIT");return {revoked:true};
  }catch(e){await db.query("ROLLBACK");throw e;}finally{db.release();}
}
// No bearer token stored; expired/revoked session state is disposable.
export async function purgeFinishedStaffSessions(){
  await pool.query("DELETE FROM staff_sessions WHERE expires_at<=NOW() OR revoked_at IS NOT NULL");
}
