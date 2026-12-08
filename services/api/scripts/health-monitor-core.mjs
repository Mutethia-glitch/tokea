// Local-only monitor. All externally visible issues come from a fixed vocabulary.
import pg from "pg";
import { readFile,readdir } from "node:fs/promises";
import { join } from "node:path";
import { identityDirectory,validateIdentityDirectory,inspectIdentityFile,identityFileId } from "../src/identity-photo-store.ts";
import { decodeIdentityKey,MAX_ENCRYPTED_BYTES } from "../src/identity-photo-crypto.ts";

export const STALE_MS=12*60*1000;
export const REMINDER_MS=60*60*1000;
export const ISSUES=[
  "api_unavailable","runtime_intake_policy","local_intake_policy","database_unavailable",
  "retention_policy","deletion_queue_pending","deletion_queue_overdue","expired_reviews",
  "storage_unavailable","storage_reference_missing","storage_scan_limit","encryption_key",
  "cleanup_heartbeat"
];
export function localDbUrl(env=process.env){
  const u=new URL(env.DATABASE_URL||"invalid:");
  if(!["postgres:","postgresql:"].includes(u.protocol)||!["127.0.0.1","localhost"].includes(u.hostname)||
    u.pathname!==(env.CI==="true"?"/tokea_ci":"/tokea_dev"))throw Error("Local monitoring database required");
  return u;
}
export function freshTime(value,now=Date.now(),limit=STALE_MS){
  const t=Date.parse(value||"");
  return Number.isFinite(t)&&t<=now&&now-t<=limit;
}
export function healthyCleanup(state,now=Date.now()){
  if(state?.version!==1||!freshTime(state.lastSuccessAt,now))return false;
  // A cleanup in progress is acceptable only with a fresh previous success and
  // a bounded current run (the worker itself has a 90-second child timeout).
  if(state.state==="running")return freshTime(state.startedAt,now,3*60*1000);
  return state.state==="ok"&&freshTime(state.finishedAt,now);
}
export function safeIssues(values){
  if(!Array.isArray(values)||values.some(x=>!ISSUES.includes(x)))return null;
  return ISSUES.filter(x=>values.includes(x));
}
export function transition(previous,issues,now=Date.now()){
  const current=safeIssues(issues);
  if(!current)throw Error("Unknown issue");
  const last=safeIssues(previous?.issues);
  const changed=JSON.stringify(last)!==JSON.stringify(current);
  const reminder=current.length>0&&!freshTime(previous?.at,now,REMINDER_MS);
  if(!current.length&&!last?.length)return null;
  if(!changed&&!reminder)return null;
  return {kind:current.length?(changed?"ALERT":"REMINDER"):"RECOVERY",
    issues:current,at:new Date(now).toISOString()};
}
export async function deliverTransition(previous,issues,send,now=Date.now()){
  const event=transition(previous,issues,now);
  if(!event)return {state:previous??null,event:null,failed:false};
  try{await send(event);return {state:{issues:event.issues,at:event.at},event,failed:false};}
  catch{return {state:previous??null,event,failed:true};}
}
async function probeApi(base,issues,fetcher,expected){
  try{
    const r=await fetcher(base+"/healthz",{redirect:"error",signal:AbortSignal.timeout(3000),cache:"no-store"});
    const j=await r.json();
    if(!r.ok||j.ok!==true||j.service!=="tokea-api")throw Error("Invalid health");
  }catch{issues.add("api_unavailable");return;}
  try{
    const r=await fetcher(base+"/healthz/security",{redirect:"error",signal:AbortSignal.timeout(3000),cache:"no-store"});
    const j=await r.json();
    if(!r.ok||j.service!=="tokea-api"||j.identityIntakeMode!==expected)throw Error("Unexpected runtime intake");
  }catch{issues.add("runtime_intake_policy");}
}
async function probeDatabase(env,issues){
  let db,refs=null;
  try{
    db=new pg.Client({connectionString:localDbUrl(env).toString(),
      connectionTimeoutMillis:3000,query_timeout:5000,statement_timeout:4000});
    await db.connect();
    await db.query("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY");
    const {rows:[p]}=await db.query("SELECT enabled,legal_hold FROM public.review_audit_retention_policy WHERE singleton");
    if(p?.enabled!==false||p?.legal_hold!==true)issues.add("retention_policy");
    const {rows:[q]}=await db.query(`SELECT
      EXISTS(SELECT 1 FROM verification_photo_deletions WHERE deleted_at IS NULL) AS pending,
      EXISTS(SELECT 1 FROM verification_photo_deletions WHERE deleted_at IS NULL AND created_at < NOW()-INTERVAL '5 minutes') AS overdue,
      EXISTS(SELECT 1 FROM age_verification_cases WHERE status IN ('pending','draft') AND expires_at<=NOW()) AS expired`);
    if(q.pending)issues.add("deletion_queue_pending");
    if(q.overdue)issues.add("deletion_queue_overdue");
    if(q.expired)issues.add("expired_reviews");
    const {rows}=await db.query(`SELECT file_key FROM (
      SELECT id_file_key AS file_key FROM age_verification_cases WHERE status IN ('pending','draft')
      UNION SELECT selfie_file_key FROM age_verification_cases WHERE status IN ('pending','draft')
      UNION SELECT file_key FROM verification_photo_deletions WHERE deleted_at IS NULL
      ) refs WHERE file_key IS NOT NULL LIMIT 501`);
    refs=rows.map(x=>x.file_key);
    await db.query("ROLLBACK");
  }catch{issues.add("database_unavailable");refs=null;}
  finally{if(db)await db.end().catch(()=>{});}
  return refs;
}
async function probeStorage(env,refs,issues,expected){
  let exists=false,dir;
  try{
    dir=identityDirectory(env.VERIFICATION_PHOTO_DIR);
    exists=await validateIdentityDirectory(dir);
    if(!exists&&(refs?.length||expected==="enabled"||env.VERIFICATION_UPLOADS_ENABLED==="true"))issues.add("storage_unavailable");
    if(exists){
      // Check a bounded set of encrypted file metadata, never decrypt or log names.
      const entries=await readdir(dir,{withFileTypes:true});
      const files=entries.filter(x=>x.name.endsWith(".enc"));
      if(files.length>500||refs?.length>500)issues.add("storage_scan_limit");
      for(const entry of files.slice(0,500)){
        const id=entry.name.slice(0,-4);
        if(!identityFileId.test(id))throw Error("Unsafe file name");
        const {info}=await inspectIdentityFile(dir,id);
        if(info.size<29||info.size>MAX_ENCRYPTED_BYTES)throw Error("Invalid ciphertext size");
      }
      for(const ref of (refs??[]).slice(0,500)){
        try{await inspectIdentityFile(dir,ref);}
        catch(e){issues.add(e?.code==="ENOENT"?"storage_reference_missing":"storage_unavailable");}
      }
      if(files.length&&!env.VERIFICATION_ENCRYPTION_KEY_BASE64)issues.add("encryption_key");
    }
  }catch{issues.add("storage_unavailable");}
  try{
    const key=env.VERIFICATION_ENCRYPTION_KEY_BASE64;
    if(key){
      decodeIdentityKey(key);
      if(key===env.PROFILE_PHOTO_KEY_BASE64)throw Error("Shared key");
    }else if(refs?.length||expected==="enabled"||env.VERIFICATION_UPLOADS_ENABLED==="true")throw Error("Missing key");
  }catch{issues.add("encryption_key");}
}
export async function collectHealth({env=process.env,heartbeatPath,fetcher=fetch,now=Date.now()}){
  const issues=new Set();
  const configured=env.MONITOR_EXPECT_IDENTITY_INTAKE??"disabled";
  const expected=configured==="enabled"?"enabled":"disabled";
  if(!["enabled","disabled"].includes(configured)||env.VERIFICATION_UPLOADS_ENABLED!==(expected==="enabled"?"true":"false"))issues.add("local_intake_policy");
  const port=Number(env.PORT||4400);
  if(!Number.isInteger(port)||port<1||port>65535)issues.add("api_unavailable");
  else await probeApi("http://127.0.0.1:"+port,issues,fetcher,expected);
  const refs=await probeDatabase(env,issues);
  await probeStorage(env,refs,issues,expected);
  try{
    const heartbeat=JSON.parse(await readFile(heartbeatPath,"utf8"));
    if(!healthyCleanup(heartbeat,now))issues.add("cleanup_heartbeat");
  }catch{issues.add("cleanup_heartbeat");}
  return ISSUES.filter(x=>issues.has(x));
}
export function eventText(event){
  const issues=safeIssues(event.issues);
  if(!issues||!["ALERT","REMINDER","RECOVERY"].includes(event.kind))throw Error("Invalid alert");
  return "Tokea local monitor "+event.kind+"\n"+event.at+"\n"+
    (issues.length?issues.join("\n"):"All monitored checks recovered.")+
    "\nLocal development only; investigate in authorized environment. No member data included.";
}
