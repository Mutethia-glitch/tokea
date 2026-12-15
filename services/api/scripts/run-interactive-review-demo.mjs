/**
 * Demo of the real Tokea staff review UI with ONLY fictional image fixtures.
 * Creates a temporary local PostgreSQL DB, seeds pending synthetic cases and
 * runs the REAL API on 127.0.0.1:4400 while the ordinary API is stopped.
 * The admin still has to sign in using verified Google OIDC.
 *
 * ctrl+C -> best-effort process cleanup, drops ONLY the newly created DB.
 * --smoke-test -> CI: review both fixtures programmatically, then cleanup.
 */
import pg from "pg";
import sharp from "sharp";
import { randomBytes } from "node:crypto";
import { spawn } from "node:child_process";
import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import net from "node:net";

const smoke=process.argv.includes("--smoke-test");
const original=process.env.DATABASE_URL;
let live;
try { live=new URL(original); } catch {}
if(!live||!["postgres:","postgresql:"].includes(live.protocol)||
   !["127.0.0.1","localhost"].includes(live.hostname)||
   !(live.pathname==="/tokea_dev"||(smoke&&process.env.CI==="true"&&live.pathname==="/tokea_ci"))){
  console.error("Refusing: only local tokea_dev (or CI-only tokea_ci) is allowed.");
  process.exit(1);
}
const ownerEmail=(smoke?"demo-owner@example.invalid":process.env.TOKEA_DEMO_OWNER_EMAIL||"").trim().toLowerCase();
if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ownerEmail)){
  console.error("Pass your Google owner email privately in TOKEA_DEMO_OWNER_EMAIL.");
  process.exit(1);
}
if(!smoke){
  if(!process.env.ADMIN_OIDC_CLIENT_ID||!process.env.ADMIN_OIDC_CLIENT_SECRET||
     process.env.ADMIN_OIDC_REDIRECT_URI!=="http://127.0.0.1:4400/admin"||
     process.env.OTP_AUTH_ENABLED!=="true"||!process.env.AUTH_PRIVATE_KEY_FILE){
    console.error("Local verified Google OAuth and JWT signing must be configured first.");
    process.exit(1);
  }
}
const appRole=decodeURIComponent(live.username);
if(!/^[A-Za-z_][A-Za-z0-9_]{0,62}$/.test(appRole)){
  console.error("Refusing unsupported app PostgreSQL role name.");process.exit(1);
}
function isListening(port){
  return new Promise(resolve=>{
    const socket=net.createConnection({host:"127.0.0.1",port});
    socket.setTimeout(750);
    socket.once("connect",()=>{socket.destroy();resolve(true);});
    socket.once("timeout",()=>{socket.destroy();resolve(false);});
    socket.once("error",()=>resolve(false));
  });
}
if(!smoke&&await isListening(4400)){
  console.error("Port 4400 is already in use. Stop the regular Tokea API first (Ctrl+C), then retry.");
  process.exit(1);
}
const adminURL=new URL(live.toString());adminURL.pathname="/postgres";
if(process.env.TOKEA_TEST_ADMIN_PASSWORD){
  adminURL.username=process.env.TOKEA_TEST_ADMIN_USER||"postgres";
  adminURL.password=process.env.TOKEA_TEST_ADMIN_PASSWORD;
}
const scratchName="tokea_review_demo_"+randomBytes(6).toString("hex");
const scratchURL=new URL(live.toString());scratchURL.pathname="/"+scratchName;
const admin=new pg.Client({connectionString:adminURL.toString()});
const apiDir=fileURLToPath(new URL("../",import.meta.url));
const photoDir=await mkdtemp(join(tmpdir(),"tokea-only-synthetic-photos-"));
const cryptoKey=randomBytes(32).toString("base64");
const cases=[];
let created=false,child=null,appPool=null,timer=null,passPrinted=false,exitCode=1;
const actor=(id)=>({id,email:null,emailVerified:false,ageVerified:false});

function fictionalGraphic(kind,displayName){
  const isId=kind==="id";
  const width=isId?1100:900,height=isId?720:900;
  const background=isId?"#ECE8F8":"#EEE6FB";
  const name=displayName.replace(/[&<>"]/g,"");
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'">'+
    '<rect width="100%" height="100%" fill="'+background+'"/>'+
    '<rect x="25" y="25" width="'+(width-50)+'" height="'+(height-50)+'" rx="28" fill="#fff" stroke="#7547DC" stroke-width="10"/>'+
    '<rect x="55" y="55" width="'+(width-110)+'" height="90" rx="10" fill="#3E286A"/>'+
    '<text x="85" y="112" fill="white" font-family="sans-serif" font-size="40" font-weight="bold">TOKEA SYNTHETIC TEST</text>'+
    '<circle cx="'+(isId?265:450)+'" cy="'+(isId?350:390)+'" r="85" fill="#A38BD4"/>'+
    '<path d="M'+(isId?115:260)+' '+(isId?590:735)+' Q'+(isId?265:450)+' '+(isId?345:535)+' '+(isId?415:640)+' '+(isId?590:735)+'Z" fill="#A38BD4"/>'+
    '<text x="'+(isId?460:110)+'" y="'+(isId?310:205)+'" fill="#382452" font-family="sans-serif" font-size="36" font-weight="bold">'+name+'</text>'+
    '<text x="'+(isId?460:115)+'" y="'+(isId?378:280)+'" fill="#382452" font-family="sans-serif" font-size="30">'+(isId?"FICTIONAL DOB: 2001-01-01":"FAKE SELFIE / NO REAL FACE")+'</text>'+
    '<text x="80" y="'+(height-75)+'" fill="#A52A52" font-family="sans-serif" font-size="32" font-weight="bold">SYNTHETIC ONLY — NOT A REAL ID</text>'+
    '</svg>';
  return sharp(Buffer.from(svg)).jpeg({quality:85}).toBuffer();
}
async function checkOutcome(){
  const q=await appPool.query(
    "SELECT u.display_name,c.status,u.age_verified_at,c.id_file_key,c.selfie_file_key FROM age_verification_cases c JOIN users u ON u.id=c.user_id WHERE c.user_id=ANY($1::uuid[])",
    [cases.map(c=>c.id)]);
  const approved=q.rows.find(r=>r.display_name==="SYNTHETIC — Approve this case");
  const declined=q.rows.find(r=>r.display_name==="SYNTHETIC — Decline this case");
  if(!approved||!declined||approved.status!=="verified"||declined.status!=="declined")return false;
  const pending=await appPool.query("SELECT COUNT(*)::int AS total FROM verification_photo_deletions WHERE deleted_at IS NULL");
  const remaining=(await readdir(photoDir)).filter(x=>x.endsWith(".enc"));
  if(!approved.age_verified_at||declined.age_verified_at||
     approved.id_file_key||approved.selfie_file_key||declined.id_file_key||declined.selfie_file_key||
     (pending.rows[0]?.total??0)!==0||remaining.length)throw Error("Decisions complete, but photo deletion or age gating verification failed.");
  return true;
}
async function stopChild(){
  if(!child||child.exitCode!==null)return;
  await new Promise(resolve=>{
    const timeout=setTimeout(resolve,3500);
    child.once("exit",()=>{clearTimeout(timeout);resolve();});
    child.kill("SIGTERM");
  });
}
try{
  await admin.connect();
  const q=await admin.query("SELECT 1 FROM pg_database WHERE datname=$1",[scratchName]);
  if(q.rowCount)throw Error("Scratch DB name collision; refusing to reuse existing DB.");
  await admin.query('CREATE DATABASE "'+scratchName+'" OWNER "'+appRole+'"');
  created=true;
  console.log("Created an entirely isolated, temporary fictional review database.");
  const conn=new pg.Client({connectionString:scratchURL.toString()});
  try{
    await conn.connect();
    for(const filename of (await readdir(new URL("../db/",import.meta.url))).filter(x=>/^\d+_.*\.sql$/.test(x)).sort()){
      await conn.query(await readFile(new URL("../db/"+filename,import.meta.url),"utf8"));
    }
    const staff=await conn.query("INSERT INTO users(display_name) VALUES('Synthetic Demo Owner') RETURNING id");
    const ownerId=staff.rows[0].id;
    await conn.query("INSERT INTO admin_memberships(user_id,role) VALUES($1,'owner')",[ownerId]);
    await conn.query("INSERT INTO staff_google_identities(email,user_id,google_subject) VALUES($1,$2,$3)",
      [ownerEmail,ownerId,smoke?"synthetic-ci-subject":null]);
    for(const name of ["SYNTHETIC — Approve this case","SYNTHETIC — Decline this case"]){
      const user=await conn.query("INSERT INTO users(display_name) VALUES($1) RETURNING id",[name]);
      cases.push({id:user.rows[0].id,name});
    }
  }finally{await conn.end();}
  process.env.DATABASE_URL=scratchURL.toString();
  process.env.VERIFICATION_PHOTO_DIR=photoDir;
  process.env.VERIFICATION_ENCRYPTION_KEY_BASE64=cryptoKey;
  process.env.VERIFICATION_UPLOADS_ENABLED="true";
  const [{pool},{uploadDocument,submitVerification,decideVerification,listReviewQueue,viewReviewPhoto}]=
    await Promise.all([import("../src/db.ts"),import("../src/verification.ts")]);
  appPool=pool;
  for(const c of cases){
    await uploadDocument(actor(c.id),"id",await fictionalGraphic("id",c.name),true);
    await uploadDocument(actor(c.id),"selfie",await fictionalGraphic("selfie",c.name),true);
    await submitVerification(actor(c.id));
  }
  const isPending=await appPool.query("SELECT COUNT(*)::int AS total FROM age_verification_cases WHERE status='pending'");
  if(isPending.rows[0]?.total!==2)throw Error("Synthetic queue seeding failed.");
  console.log("Seeded two FAKE applications using the actual encrypted upload pipeline.");
  if(smoke){
    const owner=(await appPool.query("SELECT user_id FROM staff_google_identities WHERE email=$1",[ownerEmail])).rows[0]?.user_id;
    const session=await appPool.query("INSERT INTO staff_sessions(user_id,google_subject) VALUES($1,'synthetic-ci-subject') RETURNING id",[owner]);
    const staff={id:owner,email:ownerEmail,emailVerified:true,ageVerified:false,staffSessionId:session.rows[0].id};
    const queue=await listReviewQueue(staff);
    if(queue.length!==2)throw Error("Synthetic staff queue must contain two cases.");
    for(const c of queue){
      const photo=await viewReviewPhoto(staff,c.id,"id");
      if(photo.subarray(0,2).toString("hex")!=="ffd8")throw Error("Review JPG could not be decrypted.");
      const approved=c.displayName.includes("Approve");
      await decideVerification(staff,c.id,approved?{decision:"verified"}:
        {decision:"declined",reason:"FICTIONAL DOCUMENT — testing decline workflow."});
    }
    if(!(await checkOutcome()))throw Error("Synthetic final approval/decline outcomes did not pass.");
    console.log("PASS: isolated staff queue, decrypted photos, approval, decline, age gating and file deletion.");
    exitCode=0;
  }else{
    // Never let the sandbox be mistaken for the live API or send actual emails/SMS.
    const env={
      ...process.env,DATABASE_URL:scratchURL.toString(),PORT:"4400",
      VERIFICATION_PHOTO_DIR:photoDir,VERIFICATION_ENCRYPTION_KEY_BASE64:cryptoKey,
      VERIFICATION_UPLOADS_ENABLED:"true",OTP_AUTH_ENABLED:"true",
      ENABLE_PUSH_WORKER:"false",PROFILE_PHOTOS_ENABLED:"false",
      SMTP_HOST:"",SMTP_USER:"",SMTP_PASSWORD:"",AT_API_KEY:"",
      ADMIN_PANEL_URL:"http://127.0.0.1:4400/admin",
    };
    for(const key of ["TOKEA_TEST_ADMIN_PASSWORD","TOKEA_TEST_ADMIN_USER","TOKEA_DEMO_OWNER_EMAIL",
      "EXPO_ACCESS_TOKEN","ADMIN_INVITES_FROM","AT_API_KEY"])delete env[key];
    child=spawn(process.execPath,["src/server.ts"],{cwd:apiDir,env,stdio:"inherit"});
    child.once("error",e=>console.error("Synthetic server failed:",e.message));
    console.log("");
    console.log("SYNTHETIC DEMO ONLY — temporary API on http://127.0.0.1:4400/admin");
    console.log("Use the SAME Google account you bootstrapped earlier.");
    console.log("Review the 2 clearly labeled cases. APPROVE one and DECLINE the other.");
    console.log("Your real tokea_dev DB, real Google owner record and real ID upload flag are untouched.");
    console.log("Keep this terminal open. Press Ctrl+C here to remove the synthetic demo DB/files.");
    timer=setInterval(()=>void checkOutcome().then(passed=>{
      if(passed&&!passPrinted){passPrinted=true;console.log(
        "PASS: Both admin decisions saved, age verified only on approval, encrypted test photos deleted. Ctrl+C to clean up.");
      }
    }).catch(e=>console.error("Demo outcome check:",e.message)),2500);
    await new Promise(resolve=>{
      process.once("SIGINT",resolve);process.once("SIGTERM",resolve);
      child.once("exit",resolve);
    });
    exitCode=0;
  }
}catch(e){
  console.error("Synthetic demo setup/error:",e instanceof Error?e.message:"Unknown error.");
}finally{
  if(timer)clearInterval(timer);
  await stopChild();
  if(appPool)await appPool.end().catch(()=>{});
  if(created){
    try{await admin.query('DROP DATABASE "'+scratchName+'" WITH (FORCE)');
      console.log("Removed temporary synthetic review database.");
    }catch(e){console.error("Could not remove demo DB "+scratchName+":",e.message);exitCode=1;}
  }
  await admin.end().catch(()=>{});
  await rm(photoDir,{recursive:true,force:true}).catch(e=>{
    console.error("Could not remove synthetic photo directory:",e.message);exitCode=1;
  });
  console.log("Removed temporary synthetic review images.");
}
process.exitCode=exitCode;
