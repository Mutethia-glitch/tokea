// Local M11 heartbeat. No member identifiers, file names, credentials or raw errors
// are persisted. Production monitoring must be external and always-on.
import { mkdir, readFile, writeFile, rename, rm } from "node:fs/promises";
import { join } from "node:path";
import { homedir } from "node:os";
import { randomUUID } from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const mode=process.argv[2];
const ci=process.env.CI==="true";
const dir=ci&&process.env.TOKEA_TEST_CLEANUP_STATUS_DIR
  ?process.env.TOKEA_TEST_CLEANUP_STATUS_DIR
  :join(process.env.LOCALAPPDATA||join(homedir(),".local","state"),"Tokea","retention");
const path=join(dir,"status.json");
const maxAge=12*60*1000;
async function readStatus(){
  try{return JSON.parse(await readFile(path,"utf8"));}catch{return null;}
}
async function record(state){
  await mkdir(dir,{recursive:true,mode:0o700});
  const temp=join(dir,"status-"+randomUUID()+".tmp");
  try{
    await writeFile(temp,JSON.stringify(state,null,2)+"\n",{mode:0o600,flag:"wx"});
    await rename(temp,path);
  }finally{await rm(temp,{force:true});}
}
if(mode==="--status"){
  const s=await readStatus();
  const last=Date.parse(s?.finishedAt||"");
  const age=Date.now()-last;
  if(!s||s.version!==1||s.state!=="ok"||!Number.isFinite(age)||age<0||age>maxAge){
    console.error("ALERT: independent identity cleanup failed, has not completed, or is stale.");
    if(s?.version===1)console.log("Last recorded state:",s.state,"Last success:",s.lastSuccessAt||"none");
    process.exitCode=1;
  }else console.log("PASS: independent identity cleanup heartbeat is current. Last success:",s.lastSuccessAt);
}else if(mode){
  console.error("Unknown cleanup command.");
  process.exitCode=1;
}else{
  let url;
  try{url=new URL(process.env.DATABASE_URL||"");}catch{}
  const valid=url&&["postgres:","postgresql:"].includes(url.protocol)&&
    ["127.0.0.1","localhost"].includes(url.hostname)&&
    (ci?url.pathname==="/tokea_ci":url.pathname==="/tokea_dev");
  // Retention is mandatory irrespective of intake state or invalid intake configuration.
  // The database locality guard remains in force.
  const previous=await readStatus();
  const startedAt=new Date().toISOString();
  const priorSuccess=previous?.version===1&&typeof previous.lastSuccessAt==="string"?previous.lastSuccessAt:null;
  const state={version:1,state:"running",startedAt,finishedAt:null,lastSuccessAt:priorSuccess};
  await record(state);
  let reason="unsafe_configuration";
  if(valid){
    const run=spawnSync(process.execPath,[fileURLToPath(new URL("./cleanup-verification.mjs",import.meta.url))],
      {env:process.env,stdio:"ignore",windowsHide:true,timeout:90_000,killSignal:"SIGKILL"});
    reason=run.error?.code==="ETIMEDOUT"?"timeout":run.status===0&&!run.error?null:"cleanup_failed";
  }
  const finishedAt=new Date().toISOString();
  await record({...state,state:reason?"failed":"ok",finishedAt,
    lastSuccessAt:reason?priorSuccess:finishedAt,reason});
  if(reason){
    console.error("ALERT: independent identity cleanup:",reason);
    process.exitCode=1;
  }else console.log("PASS: independent identity cleanup finished.");
}
