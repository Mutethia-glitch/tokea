// Read-only local readiness; do not create staff sessions or expose user details.
import pg from "pg";
let db;
try{
  const url=new URL(process.env.DATABASE_URL||"");
  if(!["postgres:","postgresql:"].includes(url.protocol)||!["127.0.0.1","localhost"].includes(url.hostname)||url.pathname!=="/tokea_dev"||process.env.VERIFICATION_UPLOADS_ENABLED!=="false")throw Error("Unsafe configuration");
  db=new pg.Client({connectionString:url.toString()});await db.connect();
  await db.query("BEGIN READ ONLY");
  const {rows:[s]}=await db.query("SELECT COUNT(*)::int AS active FROM staff_sessions WHERE revoked_at IS NULL AND expires_at>NOW()");
  const {rows:[e]}=await db.query("SELECT COUNT(*)::int AS n FROM staff_security_events");
  const {rows:[p]}=await db.query("SELECT enabled,legal_hold FROM review_audit_retention_policy WHERE singleton");
  await db.query("ROLLBACK");
  if(p?.enabled!==false||p?.legal_hold!==true)throw Error("Unexpected policy");
  console.log("New ID uploads: DISABLED");
  console.log("Staff session schema: READY");
  console.log("Active staff sessions:",s.active);
  console.log("Staff security events:",e.n);
  console.log("Audit deletion: DISABLED; hold ON");
  console.log("PASS: staff session readiness (read-only).");
}catch{console.error("FAIL: staff session readiness requires review.");process.exitCode=1;}
finally{if(db)await db.end().catch(()=>{});}
