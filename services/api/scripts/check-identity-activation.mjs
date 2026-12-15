// Read-only local activation preparation. Never prints keys, paths, phone numbers or IDs.
import pg from "pg";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { homedir } from "node:os";
import { identityDirectory,validateIdentityDirectory } from "../src/identity-photo-store.ts";
import { decodeIdentityKey } from "../src/identity-photo-crypto.ts";
import { healthyCleanup,freshTime } from "./health-monitor-core.mjs";
let db;let failed=false;
function report(name,ok){console.log(name+": "+(ok?"PASS":"NOT READY"));if(!ok)failed=true;}
try{
  const u=new URL(process.env.DATABASE_URL||"");
  if(!["postgres:","postgresql:"].includes(u.protocol)||!["127.0.0.1","localhost"].includes(u.hostname)||u.pathname!=="/tokea_dev"||
    process.env.VERIFICATION_UPLOADS_ENABLED!=="false"||
    (process.env.MONITOR_EXPECT_IDENTITY_INTAKE??"disabled")!=="disabled")throw Error("Unsafe configuration");
  console.log("Identity uploads: DISABLED (preflight only)");
  let directory=false,key=false;
  try{directory=await validateIdentityDirectory(identityDirectory());}catch{}
  try{const decoded=decodeIdentityKey(process.env.VERIFICATION_ENCRYPTION_KEY_BASE64);key=decoded.toString("base64")!==process.env.PROFILE_PHOTO_KEY_BASE64;}catch{}
  report("Existing private storage directory and path policy",directory);
  report("Separate 32-byte identity encryption key",key);
  db=new pg.Client({connectionString:u.toString(),connectionTimeoutMillis:3000,query_timeout:5000,statement_timeout:4000});
  await db.connect();await db.query("BEGIN READ ONLY");
  const {rows:[p]}=await db.query("SELECT enabled,legal_hold FROM public.review_audit_retention_policy WHERE singleton");
  report("Audit purge disabled and global hold ON",p?.enabled===false&&p?.legal_hold===true);
  const {rows:[o]}=await db.query("SELECT COUNT(*)::int AS n FROM admin_memberships m JOIN staff_google_identities g ON g.user_id=m.user_id JOIN users u ON u.id=m.user_id WHERE m.role='owner' AND g.google_subject IS NOT NULL AND u.is_active");
  report("Linked active owner",o.n===1);
  const {rows:[q]}=await db.query(`SELECT EXISTS(SELECT 1 FROM verification_photo_deletions WHERE deleted_at IS NULL) AS pending,
    EXISTS(SELECT 1 FROM age_verification_cases WHERE status IN ('draft','pending')) AS open_cases`);
  report("No open identity cases or pending deletion jobs",!q.pending&&!q.open_cases);
  await db.query("ROLLBACK");
  const root=join(process.env.LOCALAPPDATA||join(homedir(),".local","state"),"Tokea");
  let cleanup=false,monitor=false,runtime=false;
  try{cleanup=healthyCleanup(JSON.parse(await readFile(join(root,"retention","status.json"),"utf8")));}catch{}
  try{const s=JSON.parse(await readFile(join(root,"monitoring","status.json"),"utf8"));monitor=s.version===1&&freshTime(s.finishedAt)&&Array.isArray(s.issues)&&s.issues.length===0&&s.deliveryFailed===false;}catch{}
  try{const port=Number(process.env.PORT||4400);if(Number.isInteger(port)&&port>0&&port<=65535){const r=await fetch("http://127.0.0.1:"+port+"/healthz/security",{signal:AbortSignal.timeout(3000),redirect:"error"});const j=await r.json();runtime=r.ok&&j.service==="tokea-api"&&j.identityIntakeMode==="disabled";}}catch{}
  report("Independent cleanup heartbeat",cleanup);
  report("Independent monitoring heartbeat",monitor);
  report("Running API confirms intake disabled",runtime);
  console.log("Manual approval still required: Windows ACLs, backup exclusion, key custody, external alerting and applicable ODPC/legal requirements.");
  console.log(failed?"NOT READY: resolve technical prerequisites before enabling intake.":"PASS: local technical prerequisites only; no live collection authorized by this check.");
  if(failed)process.exitCode=1;
}catch{console.error("FAIL: activation preflight could not complete safely.");process.exitCode=1;}
finally{if(db)await db.end().catch(()=>{});}
