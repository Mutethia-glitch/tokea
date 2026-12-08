// CI-only: synthetic encrypted bytes; no HTTP server, no real identity data.
import assert from "node:assert/strict";
import { randomUUID,randomBytes,createCipheriv } from "node:crypto";
import { mkdtemp,mkdir,writeFile,readFile,rename,rm,stat,utimes } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import pg from "pg";
const url=new URL(process.env.DATABASE_URL||"invalid:");
if(process.env.CI!=="true"||!["postgres:","postgresql:"].includes(url.protocol)||
   !["127.0.0.1","localhost"].includes(url.hostname)||url.pathname!=="/tokea_ci")
  throw Error("Refusing to test outside isolated CI.");
const root=await mkdtemp(join(tmpdir(),"tokea-cleanup-ci-"));
const folder=join(root,"photos"),moved=join(root,"offline"),statusDir=join(root,"status");
const key=randomBytes(32);
const db=new pg.Client({connectionString:url.toString()});
const users=[randomUUID(),randomUUID()];
const expired=randomUUID(),active=randomUUID(),retry=randomUUID(),orphan=randomUUID();
const env={...process.env,VERIFICATION_UPLOADS_ENABLED:"false",VERIFICATION_PHOTO_DIR:folder,
  VERIFICATION_ENCRYPTION_KEY_BASE64:key.toString("base64"),TOKEA_TEST_CLEANUP_STATUS_DIR:statusDir};
function run(...args){
  const result=spawnSync(process.execPath,[fileURLToPath(new URL("./run-monitored-cleanup.mjs",import.meta.url)),...args],
    {env,stdio:"inherit",timeout:110_000});
  if(result.error)throw result.error;
  return result.status;
}
async function photo(id){
  const iv=randomBytes(12),cipher=createCipheriv("aes-256-gcm",key,iv);
  const bytes=Buffer.concat([cipher.update("synthetic only"),cipher.final()]);
  await writeFile(join(folder,id+".enc"),Buffer.concat([iv,cipher.getAuthTag(),bytes]),{mode:0o600});
}
const state=async()=>JSON.parse(await readFile(join(statusDir,"status.json"),"utf8"));
let connected=false;
try{
  await db.connect();connected=true;
  await mkdir(folder,{mode:0o700});
  for(const u of users)await db.query("INSERT INTO users(id,display_name) VALUES($1,'Synthetic cleanup fixture')",[u]);
  for(const id of [expired,active,orphan])await photo(id);
  const old=new Date(Date.now()-20*60*1000);await utimes(join(folder,orphan+".enc"),old,old);
  await db.query("INSERT INTO age_verification_cases(user_id,status,id_file_key,expires_at) VALUES($1,'draft',$2,NOW()-INTERVAL '1 minute'),($3,'draft',$4,NOW()+INTERVAL '1 hour')",[users[0],expired,users[1],active]);
  assert.equal(run(),0);assert.equal(run("--status"),0);
  await assert.rejects(stat(join(folder,expired+".enc")),{code:"ENOENT"});
  await assert.rejects(stat(join(folder,orphan+".enc")),{code:"ENOENT"});
  assert.ok((await stat(join(folder,active+".enc"))).isFile());
  const expiredCase=await db.query("SELECT status,id_file_key FROM age_verification_cases WHERE user_id=$1",[users[0]]);
  assert.deepEqual(expiredCase.rows,[{status:"expired",id_file_key:null}]);
  const prior=(await state()).lastSuccessAt;
  await photo(retry);
  await db.query("INSERT INTO verification_photo_deletions(file_key) VALUES($1)",[retry]);
  await rename(folder,moved);
  assert.equal(run(),1);assert.equal(run("--status"),1);
  assert.equal((await state()).lastSuccessAt,prior);
  assert.equal((await db.query("SELECT 1 FROM verification_photo_deletions WHERE file_key=$1",[retry])).rowCount,1);
  await rename(moved,folder);
  env.VERIFICATION_UPLOADS_ENABLED="true";
  assert.equal(run(),0);assert.equal(run("--status"),0);
  env.VERIFICATION_UPLOADS_ENABLED="false";
  await assert.rejects(stat(join(folder,retry+".enc")),{code:"ENOENT"});
  assert.equal((await db.query("SELECT 1 FROM verification_photo_deletions WHERE file_key=$1",[retry])).rowCount,0);
  assert.ok((await stat(join(folder,active+".enc"))).isFile());
  const stale={...await state(),finishedAt:new Date(Date.now()-20*60*1000).toISOString()};
  await writeFile(join(statusDir,"status.json"),JSON.stringify(stale));
  assert.equal(run("--status"),1);
  console.log("PASS: independent cleanup with API stopped, active file preserved, outage recovery with intake enabled and stale heartbeat detection.");
}finally{
  try{if(connected){
    await db.query("DELETE FROM verification_photo_deletions WHERE file_key=$1",[retry]);
    await db.query("DELETE FROM users WHERE id=ANY($1::uuid[])",[users]);
  }}finally{try{await db.end();}finally{await rm(root,{recursive:true,force:true});}}
}
