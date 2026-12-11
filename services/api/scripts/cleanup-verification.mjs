// Read-only intake state; perform cleanup independently of the upload flag.
// This script NEVER authorizes collection of real identity photos.
const intake=process.env.VERIFICATION_UPLOADS_ENABLED==="true";
console.log("New ID uploads:",intake?"ENABLED":"DISABLED (safe default)");
const {pool}=await import("../src/db.ts");
try {
  const {purgeExpiredVerificationPhotos,drainPhotoDeletionQueue}=await import("../src/verification.ts");
  const expired=await purgeExpiredVerificationPhotos(true);
  const removed=await drainPhotoDeletionQueue();
  const pending=await pool.query(
    "SELECT COUNT(*)::int AS count FROM verification_photo_deletions WHERE deleted_at IS NULL");
  const late=await pool.query(
    "SELECT COUNT(*)::int AS count FROM verification_photo_deletions WHERE deleted_at IS NULL AND created_at < NOW()-INTERVAL '5 minutes'");
  const expiredOpen=await pool.query(
    "SELECT COUNT(*)::int AS count FROM age_verification_cases WHERE status IN ('pending','draft') AND expires_at<=NOW()");
  console.log("Expired cases:",expired,"Processed deletion jobs:",removed,
    "Remaining:",pending.rows[0]?.count??0,"Overdue:",late.rows[0]?.count??0,
    "Expired-but-open cases:",expiredOpen.rows[0]?.count??0);
  if((pending.rows[0]?.count??0)>0 || (expiredOpen.rows[0]?.count??0)>0)
    throw Error("Expired identity reviews or outstanding encrypted photo deletions require review.");
} finally {
  await pool.end();
}
