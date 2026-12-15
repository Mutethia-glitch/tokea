import { pool } from "./db.js";
import { ApiError, type AuthenticatedUser, requireAdmin } from "./auth.js";
import { savePhoto, removePhoto, readPhoto, sweepUnreferencedPhotos,
  requireExistingPhotoStore } from "./private-photos.js";
import { enqueueNotice } from "./notice.js";
import { z } from "zod";

const uuid=z.uuid();
type ReviewCase={
  id:string;user_id:string;status:"draft"|"pending"|"verified"|"declined"|"expired";
  id_file_key:string|null;selfie_file_key:string|null;created_at:Date;expires_at:Date;
  submitted_at:Date|null;reviewed_at:Date|null;reviewed_by:string|null;decline_reason:string|null;consent_at:Date|null;
};
export const decisionSchema=z.object({
  decision:z.enum(["verified","declined"]),
  reason:z.string().trim().min(5).max(240).optional(),
}).strict().refine(x=>x.decision!=="declined"||!!x.reason,{message:"Declining a review requires a reason."});
const REVIEW_TEXT="Your documents were received. Our support team aims to review within 5 minutes during staffed hours; timing is not guaranteed.";
export async function getVerificationStatus(userId:string) {
  const [account,result]=await Promise.all([
    pool.query<{age_verified_at:Date|null}>("SELECT age_verified_at FROM users WHERE id=$1",[userId]),
    pool.query<ReviewCase>("SELECT * FROM age_verification_cases WHERE user_id=$1 ORDER BY created_at DESC LIMIT 1",[userId]),
  ]);
  const latest=result.rows[0];
  return {
    verified:!!account.rows[0]?.age_verified_at,
    status:account.rows[0]?.age_verified_at?"verified":latest?.status??"not_submitted",
    submittedAt:latest?.submitted_at??null,expiresAt:latest?.expires_at??null,
    reason:latest?.decline_reason??null,
    canUpload:process.env.VERIFICATION_UPLOADS_ENABLED==="true" &&
      !account.rows[0]?.age_verified_at &&
      (!latest||["draft","declined","expired"].includes(latest.status)),
    reviewTarget:"We aim to review within 5 minutes during staffed hours. This is not guaranteed.",
  };
}
export async function uploadDocument(user:AuthenticatedUser,kind:"id"|"selfie",bytes:Buffer,consented:boolean) {
  if(!consented)throw new ApiError(400,"Please agree to temporary identity-photo review before uploading.");
  if(user.ageVerified)throw new ApiError(409,"Account already age verified.");
  const receivedAt=new Date();
  const fileKey=await savePhoto(bytes,kind);
  let db;
  try{db=await pool.connect();}
  catch(error){
    await removePhoto(fileKey).catch(()=>{});
    throw error;
  }
  let committed=false;
  let old:string|null=null;
  try {
    await db.query("BEGIN");
    // Serialize initial uploads, including when no case exists yet.
    await db.query("SELECT pg_advisory_xact_lock(hashtextextended($1,0))",["age-upload:"+user.id]);
    const account=await db.query("SELECT 1 FROM users WHERE id=$1 AND is_active AND age_verified_at IS NULL",[user.id]);
    if(!account.rowCount)throw new ApiError(409,"Account no longer eligible for review.");
    const recent=await db.query<ReviewCase>("SELECT * FROM age_verification_cases WHERE user_id=$1 ORDER BY created_at DESC LIMIT 1 FOR UPDATE",[user.id]);
    let row=recent.rows[0];
    if(row?.status==="pending")throw new ApiError(409,"Age review is already in progress.");
    if(row?.status==="verified")throw new ApiError(409,"Review already completed.");
    if(row?.status==="draft"&&row.expires_at.getTime()<=Date.now()) {
      for(const key of [row.id_file_key,row.selfie_file_key]) {
        if(key)await db.query("INSERT INTO verification_photo_deletions(file_key) VALUES($1) ON CONFLICT DO NOTHING",[key]);
      }
      await db.query(`UPDATE age_verification_cases
        SET status='expired',id_file_key=NULL,selfie_file_key=NULL WHERE id=$1`,[row.id]);
      row=undefined;
    }
    if(!row||row.status!=="draft") {
      const result=await db.query<ReviewCase>(
        "INSERT INTO age_verification_cases(user_id,expires_at) VALUES($1,$2) RETURNING *",
        [user.id,new Date(receivedAt.getTime()+24*60*60*1000)]);
      row=result.rows[0]!;
    }
    old=kind==="id"?row.id_file_key:row.selfie_file_key;
    const column=kind==="id"?"id_file_key":"selfie_file_key";
    await db.query(`UPDATE age_verification_cases SET ${column}=$1,consent_at=COALESCE(consent_at,NOW()) WHERE id=$2 AND status='draft'`,[fileKey,row.id]);
    if(old)await db.query("INSERT INTO verification_photo_deletions(file_key) VALUES($1) ON CONFLICT DO NOTHING",[old]);
    await db.query("COMMIT");
    committed=true;
    return {received:true,kind};
  } catch(e) {
    if(!committed){
      await db.query("ROLLBACK").catch(()=>{});
      await removePhoto(fileKey).catch(()=>{});
    }
    throw e;
  }finally{
    db.release();
    // Cleanup must NEVER erase the new file or undo a committed upload when it fails.
    if(committed)await drainPhotoDeletionQueue().catch(e=>
      console.error("Old photo deletion queued for retry",e instanceof Error?e.message:"Cleanup failed"));
  }
}
export async function submitVerification(user:AuthenticatedUser) {
  if(user.ageVerified)throw new ApiError(409,"Already verified.");
  const db=await pool.connect();
  try{
    await db.query("BEGIN");
    const found=await db.query<ReviewCase>("SELECT * FROM age_verification_cases WHERE user_id=$1 AND status='draft' FOR UPDATE",[user.id]);
    const row=found.rows[0];
    if(!row)throw new ApiError(409,"Upload your ID and selfie first.");
    if(!row.id_file_key||!row.selfie_file_key)throw new ApiError(409,"Both a clear ID photo and a clear selfie are required.");
    if(!row.consent_at)throw new ApiError(409,"Your consent to temporary photo review is required.");
    if(row.expires_at.getTime()<=Date.now())throw new ApiError(410,"Your uploads expired. Please start again.");
    await db.query("UPDATE age_verification_cases SET status='pending',submitted_at=NOW() WHERE id=$1",[row.id]);
    await enqueueNotice(db,user.id,"verification_submitted","Age verification submitted",REVIEW_TEXT,"/verification");
    await db.query("COMMIT");
    return {status:"pending" as const,message:REVIEW_TEXT};
  }catch(e){await db.query("ROLLBACK");throw e;}finally{db.release();}
}
export async function listReviewQueue(admin:AuthenticatedUser) {
  await requireAdmin(admin);
  const r=await pool.query<{id:string;user_id:string;display_name:string;submitted_at:Date;expires_at:Date}>(
    `SELECT c.id,c.user_id,u.display_name,c.submitted_at,c.expires_at FROM age_verification_cases c
      JOIN users u ON u.id=c.user_id WHERE c.status='pending' AND c.expires_at>NOW()
      ORDER BY c.submitted_at ASC LIMIT 100`);
  return r.rows.map(x=>({id:x.id,userId:x.user_id,displayName:x.display_name,
    submittedAt:x.submitted_at,expiresAt:x.expires_at}));
}
export async function viewReviewPhoto(admin:AuthenticatedUser,id:string,kind:"id"|"selfie") {
  await requireAdmin(admin);
  if(!uuid.safeParse(id).success)throw new ApiError(400,"Invalid verification ID.");
  const r=await pool.query<ReviewCase>(
    "SELECT * FROM age_verification_cases WHERE id=$1 AND status='pending' AND expires_at>NOW()",[id]);
  const row=r.rows[0];
  if(!row)throw new ApiError(404,"Review is no longer available.");
  const file=kind==="id"?row.id_file_key:row.selfie_file_key;
  if(!file)throw new ApiError(404,"Photo missing.");
  const bytes=await readPhoto(file);
  await requireAdmin(admin); // recheck after disk I/O before audit and response
  // The photo is not returned if this access cannot be recorded.
  await pool.query(
    "INSERT INTO review_audit_events(case_id,reviewer_user_id,action) VALUES($1,$2,$3)",
    [id,admin.id,kind==="id"?"id_view":"selfie_view"]);
  return bytes;
}

/** Owner-only operational audit. Identifiers and actions only; no images,
 * ID data, birth dates, review notes, or application display names.
 */
export async function listReviewAudit(admin:AuthenticatedUser,limit=30) {
  await requireAdmin(admin,true);
  const rows=await pool.query<{
    id:string;case_id:string;reviewer_user_id:string;action:string;created_at:Date;
  }>(
    "SELECT id,case_id,reviewer_user_id,action,created_at "+
    "FROM review_audit_events ORDER BY created_at DESC,id DESC LIMIT $1",
    [Math.min(100,Math.max(1,limit))]);
  return rows.rows.map(x=>({
    id:x.id,caseId:x.case_id,reviewerId:x.reviewer_user_id,
    action:x.action,createdAt:x.created_at,
  }));
}
export async function decideVerification(admin:AuthenticatedUser,id:string,decision:z.infer<typeof decisionSchema>) {
  await requireAdmin(admin);
  if(!uuid.safeParse(id).success)throw new ApiError(400,"Invalid verification ID.");
  const db=await pool.connect();
  try{
    await db.query("BEGIN");
    await requireAdmin(admin,false,db);
    const r=await db.query<ReviewCase>("SELECT * FROM age_verification_cases WHERE id=$1 FOR UPDATE",[id]);
    const c=r.rows[0];
    if(!c)throw new ApiError(404,"Submission not found.");
    if(c.status!=="pending"||c.expires_at.getTime()<=Date.now())
      throw new ApiError(409,"This case is closed, expired or already reviewed. Final decisions cannot be changed.");
    const result=await db.query(`UPDATE age_verification_cases
      SET status=$1,reviewed_by=$2,reviewed_at=NOW(),decline_reason=$3,
          id_file_key=NULL,selfie_file_key=NULL
      WHERE id=$4 AND status='pending' RETURNING id`,
      [decision.decision,admin.id,decision.reason??null,id]);
    if(!result.rowCount)throw new ApiError(409,"Already reviewed.");
    if(decision.decision==="verified"){
      await db.query("UPDATE users SET age_verified_at=NOW() WHERE id=$1 AND age_verified_at IS NULL",[c.user_id]);
      // Preserve inbox history but remove the obsolete unread age reminder.
      await db.query(`UPDATE notifications SET read_at=COALESCE(read_at,NOW())
        WHERE recipient_user_id=$1 AND kind='age_verification_required' AND read_at IS NULL`,[c.user_id]);
    }
    const approved=decision.decision==="verified";
    await enqueueNotice(db,c.user_id,approved?"verification_approved":"verification_declined",
      approved?"Your age is verified":"Age verification not approved",
      approved?"You earned your blue age-verified badge! You can now host and join meetups.":"Your submission could not be verified. Check your profile for details.",
      approved?"/profile":"/verification");
    for(const file of [c.id_file_key,c.selfie_file_key]){
      if(file)await db.query("INSERT INTO verification_photo_deletions(file_key) VALUES($1) ON CONFLICT DO NOTHING",[file]);
    }
    // Commit the audit and the decision together, or neither.
    await db.query(
      "INSERT INTO review_audit_events(case_id,reviewer_user_id,action) VALUES($1,$2,$3)",
      [id,admin.id,approved?"approved":"declined"]);
    await db.query("COMMIT");
  }catch(e){await db.query("ROLLBACK");throw e;}finally{db.release();}
  // A transient file-system failure cannot reverse a committed final decision.
  await drainPhotoDeletionQueue().catch(e=>
    console.error("Review photos queued for retry",e instanceof Error?e.message:"Cleanup failed"));
  return {status:decision.decision,final:true};
}
/** Persisted deletion jobs are retried after service restart. */
export async function drainPhotoDeletionQueue(){
  // Disabling new ID uploads must NOT disable previously queued deletions.
  const r=await pool.query<{file_key:string}>(`SELECT file_key FROM verification_photo_deletions
    WHERE deleted_at IS NULL ORDER BY created_at ASC LIMIT 300`);
  // Never report success against an accidentally missing/moved private store.
  if(r.rows.length>0)await requireExistingPhotoStore();
  let done=0;
  for(const row of r.rows){
    try{
      await removePhoto(row.file_key);
      // After deletion, remove the old file ID from the queue entirely.
      await pool.query("DELETE FROM verification_photo_deletions WHERE file_key=$1",[row.file_key]);
      done++;
    }catch(e){
      await pool.query("UPDATE verification_photo_deletions SET attempts=attempts+1,last_error=$2 WHERE file_key=$1",
        [row.file_key,e instanceof Error?e.message.slice(0,240):"Deletion failed"]);
    }
  }
  return done;
}
/** Expire all pending/draft images at 24 hours and queue secure deletion atomically. */
export async function purgeExpiredVerificationPhotos(strict=false){
  // Expiration/deletion continues even when the intake feature flag is off.
  const db=await pool.connect();let expired=0;
  try{
    await db.query("BEGIN");
    const cases=await db.query<ReviewCase>(`SELECT * FROM age_verification_cases
      WHERE status IN ('draft','pending') AND expires_at<=NOW()
      ORDER BY expires_at ASC FOR UPDATE SKIP LOCKED LIMIT 300`);
    for(const c of cases.rows){
      await db.query(`UPDATE age_verification_cases
        SET status='expired',id_file_key=NULL,selfie_file_key=NULL WHERE id=$1`,[c.id]);
      for(const key of [c.id_file_key,c.selfie_file_key]){
        if(key)await db.query("INSERT INTO verification_photo_deletions(file_key) VALUES($1) ON CONFLICT DO NOTHING",[key]);
      }
      await enqueueNotice(db,c.user_id,"verification_expired","Age review expired",
        "Your review period ended. You can send new photos for another review.","/verification");
      expired++;
    }
    await db.query("COMMIT");
  }catch(e){await db.query("ROLLBACK");throw e;}finally{db.release();}
  await drainPhotoDeletionQueue();
  // Recover encrypted photos orphaned by a crash between disk write and SQL commit.
  // The grace period keeps active uploads from being removed mid-request.
  const current=await pool.query<{file_key:string}>(`SELECT id_file_key AS file_key FROM age_verification_cases
      WHERE status IN ('draft','pending') AND id_file_key IS NOT NULL
    UNION ALL SELECT selfie_file_key AS file_key FROM age_verification_cases
      WHERE status IN ('draft','pending') AND selfie_file_key IS NOT NULL`);
  if(strict&&current.rows.length>0)await requireExistingPhotoStore();
  await sweepUnreferencedPhotos(new Set(current.rows.map(r=>r.file_key)),10*60*1000,strict);
  return expired;
}
