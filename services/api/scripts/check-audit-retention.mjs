// Read-only owner rollout check: no deletion, role grants or policy edits.
import pg from "pg";
let db;
try {
  const url=new URL(process.env.DATABASE_URL||"");
  if(!["postgres:","postgresql:"].includes(url.protocol)||
    !["127.0.0.1","localhost"].includes(url.hostname)||url.pathname!=="/tokea_dev"||
    process.env.VERIFICATION_UPLOADS_ENABLED!=="false")throw Error("Unsafe local configuration");
  db=new pg.Client({connectionString:url.toString()});
  await db.connect();
  await db.query("BEGIN READ ONLY");
  const {rows:[p]}=await db.query("SELECT enabled,legal_hold,retention_days,approval_ref,approved_at FROM public.review_audit_retention_policy WHERE singleton");
  const {rows:[a]}=await db.query("SELECT COUNT(*)::int AS n FROM public.review_audit_events");
  const {rows:[r]}=await db.query("SELECT COUNT(*)::int AS n FROM public.review_audit_retention_runs");
  const {rows:[f]}=await db.query("SELECT to_regprocedure('public.purge_expired_review_audit()') IS NOT NULL AS installed");
  await db.query("ROLLBACK");
  if(!p||p.enabled!==false||p.legal_hold!==true||p.retention_days!==null||
    p.approval_ref!==null||p.approved_at!==null||!f?.installed||r.n!==0)
    throw Error("Unexpected retention state");
  console.log("New ID uploads: DISABLED");
  console.log("Audit retention: DISABLED (no approved period)");
  console.log("Audit deletion hold: ON");
  console.log("Existing audit records:",a.n);
  console.log("Authorized retention runs:",r.n);
  console.log("PASS: audit retention schema installed; deletion remains disabled.");
} catch {
  console.error("FAIL: local audit retention readiness requires review. No purge was attempted.");
  process.exitCode=1;
} finally {if(db)await db.end().catch(()=>{});}
