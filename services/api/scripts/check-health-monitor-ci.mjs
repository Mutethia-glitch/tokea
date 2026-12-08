// CI-only: fake API/SMTP and disposable synthetic database/file records.
import assert from "node:assert/strict";
import pg from "pg";
import { randomUUID,randomBytes } from "node:crypto";
import { mkdtemp,mkdir,writeFile,rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { collectHealth,localDbUrl,healthyCleanup,transition,deliverTransition,eventText,REMINDER_MS } from "./health-monitor-core.mjs";
if(process.env.CI!=="true")throw Error("CI only");
const url=localDbUrl(),db=new pg.Client({connectionString:url.toString()});
const root=await mkdtemp(join(tmpdir(),"tokea-monitor-ci-"));
const dir=join(root,"photos"),heartbeatPath=join(root,"heartbeat.json");
const user=randomUUID(),file=randomUUID();
const now=Date.now(),stamp=new Date(now).toISOString();
const heartbeat={version:1,state:"ok",finishedAt:stamp,lastSuccessAt:stamp};
let apiUp=true,intakeDisabled=true,connected=false;
const fetcher=async(path)=>{
  if(!apiUp)throw Error("Synthetic outage");
  return Response.json(path.endsWith("/security")?
    {service:"tokea-api",identityIntakeDisabled:intakeDisabled,identityIntakeMode:intakeDisabled?"disabled":"enabled"}:{ok:true,service:"tokea-api"});
};
const env={...process.env,VERIFICATION_UPLOADS_ENABLED:"false",VERIFICATION_PHOTO_DIR:dir,
  VERIFICATION_ENCRYPTION_KEY_BASE64:randomBytes(32).toString("base64")};
const probe=()=>collectHealth({env,heartbeatPath,fetcher,now});
try{
  await db.connect();connected=true;
  await mkdir(dir,{mode:0o700});await writeFile(heartbeatPath,JSON.stringify(heartbeat));
  assert.deepEqual(await probe(),[]);
  apiUp=false;assert.deepEqual(await probe(),["api_unavailable"]);apiUp=true;
  intakeDisabled=false;assert.deepEqual(await probe(),["runtime_intake_policy"]);intakeDisabled=true;
  env.VERIFICATION_UPLOADS_ENABLED="true";assert.deepEqual(await probe(),["local_intake_policy"]);
  env.MONITOR_EXPECT_IDENTITY_INTAKE="enabled";intakeDisabled=false;
  assert.deepEqual(await probe(),[]);
  const oldKey=env.VERIFICATION_ENCRYPTION_KEY_BASE64;delete env.VERIFICATION_ENCRYPTION_KEY_BASE64;
  assert.ok((await probe()).includes("encryption_key"));env.VERIFICATION_ENCRYPTION_KEY_BASE64=oldKey;
  await rm(dir,{recursive:true,force:true});assert.ok((await probe()).includes("storage_unavailable"));await mkdir(dir,{mode:0o700});
  intakeDisabled=true;assert.deepEqual(await probe(),["runtime_intake_policy"]);
  env.VERIFICATION_UPLOADS_ENABLED="false";env.MONITOR_EXPECT_IDENTITY_INTAKE="invalid";assert.deepEqual(await probe(),["local_intake_policy"]);
  delete env.MONITOR_EXPECT_IDENTITY_INTAKE;
  await writeFile(heartbeatPath,JSON.stringify({...heartbeat,lastSuccessAt:new Date(now-13*60_000).toISOString()}));
  assert.deepEqual(await probe(),["cleanup_heartbeat"]);await writeFile(heartbeatPath,JSON.stringify(heartbeat));
  assert.equal(healthyCleanup({...heartbeat,state:"running",startedAt:stamp},now),true);
  assert.equal(healthyCleanup({...heartbeat,state:"failed"},now),false);
  assert.equal(healthyCleanup({...heartbeat,state:"running",startedAt:new Date(now-4*60_000).toISOString()},now),false);
  await db.query("INSERT INTO users(id,display_name) VALUES($1,'Synthetic monitor fixture')",[user]);
  await db.query("INSERT INTO age_verification_cases(user_id,status,id_file_key,expires_at) VALUES($1,'draft',$2,NOW()-INTERVAL '1 minute')",[user,file]);
  await db.query("INSERT INTO verification_photo_deletions(file_key,created_at) VALUES($1,NOW()-INTERVAL '6 minutes')",[file]);
  const issues=await probe();
  for(const i of ["deletion_queue_pending","deletion_queue_overdue","expired_reviews","storage_reference_missing"])assert.ok(issues.includes(i),i);
  // No monitor mutation: synthetic rows must remain.
  assert.equal((await db.query("SELECT 1 FROM verification_photo_deletions WHERE file_key=$1",[file])).rowCount,1);
  assert.equal((await db.query("SELECT 1 FROM age_verification_cases WHERE user_id=$1 AND status='draft'",[user])).rowCount,1);
  await rm(dir,{recursive:true,force:true});
  assert.ok((await probe()).includes("storage_unavailable"));
  await db.query("DELETE FROM verification_photo_deletions WHERE file_key=$1",[file]);
  await db.query("DELETE FROM users WHERE id=$1",[user]);
  await mkdir(dir,{mode:0o700});
  assert.deepEqual(await probe(),[]);
  const badUrl=new URL(url);badUrl.port="1";
  assert.ok((await collectHealth({env:{...env,DATABASE_URL:badUrl.toString()},heartbeatPath,fetcher,now})).includes("database_unavailable"));
  assert.equal(transition(null,[],now),null);
  const events=[],send=async event=>{events.push(event);};
  const first=await deliverTransition(null,["api_unavailable"],send,now);
  assert.equal(first.event.kind,"ALERT");
  assert.equal((await deliverTransition(first.state,["api_unavailable"],send,now+1000)).event,null);
  const repeat=await deliverTransition(first.state,["api_unavailable"],send,now+REMINDER_MS+1);
  assert.equal(repeat.event.kind,"REMINDER");
  const failed=await deliverTransition(repeat.state,[],async()=>{throw Error("Fake SMTP outage");},now+REMINDER_MS+2);
  assert.equal(failed.failed,true);assert.deepEqual(failed.state,repeat.state);
  const recovery=await deliverTransition(failed.state,[],send,now+REMINDER_MS+3);
  assert.equal(recovery.event.kind,"RECOVERY");assert.equal(transition(recovery.state,[],now+REMINDER_MS+4),null);
  assert.equal(events.length,3);
  assert.ok(!eventText(first.event).includes(file));assert.ok(!eventText(first.event).includes(user));
  console.log("PASS: read-only monitoring detects outages, unsafe intake, stale heartbeat, overdue deletion/storage failures; synthetic alerts deduplicate, retry and recover.");
}finally{
  try{if(connected){
    await db.query("DELETE FROM verification_photo_deletions WHERE file_key=$1",[file]);
    await db.query("DELETE FROM users WHERE id=$1",[user]);
  }}finally{await db.end().catch(()=>{});await rm(root,{recursive:true,force:true});}
}
