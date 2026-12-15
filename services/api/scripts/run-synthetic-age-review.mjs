/**
 * Windows-friendly one-shot synthetic ID/selfie review E2E test.
 * Creates a uniquely named LOCAL temporary DB; runs migrations and test suites;
 * drops only the DB this process just created. NEVER copies existing member data.
 * Local PostgreSQL app role may have CREATEDB; otherwise pass ephemeral DBA
 * password via TOKEA_TEST_ADMIN_PASSWORD (not in .env.local). No real photos.
 *
 * Usage (from services/api):
 *   bun --env-file=.env.local scripts/run-synthetic-age-review.mjs
 */
import pg from "pg";
import { randomBytes } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

let liveURL;
try{liveURL=new URL(process.env.DATABASE_URL);}catch{/* fail closed */}
if(!liveURL||!["postgres:","postgresql:"].includes(liveURL.protocol)||
   !["localhost","127.0.0.1"].includes(liveURL.hostname)||
   !(liveURL.pathname==="/tokea_dev" ||
     (process.env.CI==="true"&&liveURL.pathname==="/tokea_ci"))){
  console.error("Refusing to run: use local tokea_dev, or tokea_ci inside CI only.");
  process.exit(1);
}
// Use maintenance DB ONLY. The real tokea_dev member DB is never queried.
// When the app role has no CREATEDB, a separate local PostgreSQL DBA can create
// a scratch DB owned by the app role. No permanent ALTER ROLE/GRANT is required.
const appRole=decodeURIComponent(liveURL.username);
if(!/^[A-Za-z_][A-Za-z0-9_]{0,62}$/.test(appRole)){
  console.error("Refusing unsupported local app DB role name.");
  process.exit(1);
}
const adminURL=new URL(liveURL.toString());
adminURL.pathname="/postgres";
const separateDbaPassword=process.env.TOKEA_TEST_ADMIN_PASSWORD;
if(separateDbaPassword){
  adminURL.username=process.env.TOKEA_TEST_ADMIN_USER||"postgres";
  adminURL.password=separateDbaPassword;
}
const unique="tokea_review_test_"+randomBytes(6).toString("hex");
const sandboxURL=new URL(liveURL.toString());
sandboxURL.pathname="/"+unique;
const admin=new pg.Client({connectionString:adminURL.toString()});
let created=false,exitCode=1;
try{
  await admin.connect();
  // PostgreSQL CREATE/DROP DATABASE cannot be parameterized; identifier is random hex,
  // not user input. Collision refuses to touch preexisting databases.
  const existing=await admin.query("SELECT 1 FROM pg_database WHERE datname=$1",[unique]);
  if(existing.rowCount)throw Error("Disposable database already exists; refusing to reuse it.");
  await admin.query(`CREATE DATABASE "${unique}" OWNER "${appRole}"`);
  created=true;
  console.log("Created isolated synthetic review database (no member data copied).");
  const database=new pg.Client({connectionString:sandboxURL.toString()});
  try{
    await database.connect();
    const migrations=new URL("../db/",import.meta.url);
    for(const file of (await readdir(migrations)).filter(f=>/^\d+_.*\.sql$/.test(f)).sort()){
      const sql=await readFile(new URL(file,migrations),"utf8");
      await database.query(sql);
    }
  }finally{await database.end();}
  console.log("Migrations applied; running ONLY synthetic age-review and signed-HTTP tests.");
  const apiDir=fileURLToPath(new URL("../",import.meta.url));
  const childEnv={...process.env,
    DATABASE_URL:sandboxURL.toString(),
    OTP_AUTH_ENABLED:"false",
    VERIFICATION_UPLOADS_ENABLED:"false",
    ADMIN_OIDC_CLIENT_ID:"",
    ADMIN_OIDC_CLIENT_SECRET:"",
    VERIFICATION_PHOTO_DIR:"",
    VERIFICATION_ENCRYPTION_KEY_BASE64:"",
  };
  // Keep DBA access and unrelated real app/service secrets out of test processes.
  for(const key of [
    "TOKEA_TEST_ADMIN_PASSWORD","TOKEA_TEST_ADMIN_USER","SMTP_PASSWORD","SMTP_USER",
    "AT_API_KEY","OTP_HMAC_SECRET","ADMIN_OIDC_CLIENT_SECRET",
    "AUTH_PRIVATE_KEY_FILE","PROFILE_PHOTO_KEY_BASE64","EXPO_ACCESS_TOKEN"
  ])delete childEnv[key];
  const run=spawnSync(process.execPath,[
    "run","test","src/verification.integration.test.ts","src/http.integration.test.ts"
  ],{cwd:apiDir,env:childEnv,stdio:"inherit",timeout:240_000});
  if(run.error)throw run.error;
  if(run.status!==0)throw Error("Synthetic verification integration tests failed.");
  exitCode=0;
  console.log("PASS: synthetic review, permission boundaries, expiry and private-photo deletion.");
}catch(error){
  if(error?.code==="42501"&&!separateDbaPassword){
    console.error("Your Tokea DB user cannot CREATE DATABASE. Use the local postgres DBA password for this one-shot test via TOKEA_TEST_ADMIN_PASSWORD; no CREATEDB grant is needed.");
  }else console.error("Synthetic review check failed:",
    error instanceof Error?error.message:"Unknown error");
}finally{
  if(created){
    try{
      // Drop ONLY the random DB created during this exact invocation.
      await admin.query(`DROP DATABASE "${unique}" WITH (FORCE)`);
      console.log("Removed the temporary test database.");
    }catch(e){
      console.error("Temporary test DB cleanup failed; remove it manually after checking:",
        e instanceof Error?e.message:"Unknown error");
      exitCode=1;
    }
  }
  await admin.end().catch(()=>{});
}
process.exitCode=exitCode;
