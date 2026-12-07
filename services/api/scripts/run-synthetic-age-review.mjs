/**
 * Windows-friendly one-shot synthetic ID/selfie review E2E test.
 * Creates a uniquely named LOCAL temporary DB; runs migrations and test suites;
 * drops only the DB this process just created. NEVER copies existing member data.
 * Requires PostgreSQL role to have CREATEDB privilege. No real photos or auth.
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
// Use the same PostgreSQL instance/credentials, but NEVER execute SQL on tokea_dev.
const adminURL=new URL(liveURL.toString());
adminURL.pathname="/postgres";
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
  await admin.query(`CREATE DATABASE "${unique}"`);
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
  const run=spawnSync(process.execPath,[
    "run","test","src/verification.integration.test.ts","src/http.integration.test.ts"
  ],{cwd:apiDir,env:{
      ...process.env,
      DATABASE_URL:sandboxURL.toString(),
      OTP_AUTH_ENABLED:"false",
      VERIFICATION_UPLOADS_ENABLED:"false",
      // Keep real Google credentials and private image paths out of the test child.
      ADMIN_OIDC_CLIENT_ID:"",
      ADMIN_OIDC_CLIENT_SECRET:"",
      VERIFICATION_PHOTO_DIR:"",
      VERIFICATION_ENCRYPTION_KEY_BASE64:"",
    },stdio:"inherit",timeout:240_000});
  if(run.error)throw run.error;
  if(run.status!==0)throw Error("Synthetic verification integration tests failed.");
  exitCode=0;
  console.log("PASS: synthetic review, permission boundaries, expiry and private-photo deletion.");
}catch(error){
  console.error("Synthetic review check failed:",error instanceof Error?error.message:"Unknown error");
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
