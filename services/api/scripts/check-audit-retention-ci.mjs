// CI-only isolated database and login roles; no real audit data.
import assert from "node:assert/strict";
import pg from "pg";
import { randomBytes,randomUUID } from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const url=new URL(process.env.DATABASE_URL||"invalid:");
if(process.env.CI!=="true"||!["postgres:","postgresql:"].includes(url.protocol)||
   !["127.0.0.1","localhost"].includes(url.hostname)||url.pathname!=="/tokea_ci")
  throw Error("Retention regression requires isolated CI PostgreSQL.");
const suffix=randomBytes(6).toString("hex"),name="tokea_audit_ci_"+suffix;
const appName="tokea_audit_app_"+suffix,opName="tokea_audit_op_"+suffix;
const password=randomBytes(24).toString("hex");
const admin=new pg.Client({connectionString:url.toString()});
let owner,app,op,created=false,appCreated=false,opCreated=false;
const scratch=new URL(url);scratch.pathname="/"+name;
function migrate(){
  const run=spawnSync(process.execPath,[fileURLToPath(new URL("./migrate.mjs",import.meta.url))],
    {env:{...process.env,DATABASE_URL:scratch.toString()},stdio:"inherit",timeout:60_000});
  if(run.error)throw run.error;
  assert.equal(run.status,0);
}
function login(role){
  const u=new URL(scratch);u.username=role;u.password=password;
  return new pg.Client({connectionString:u.toString()});
}
const deny=(promise,code)=>assert.rejects(promise,{code});
try{
  await admin.connect();
  await admin.query('CREATE DATABASE "'+name+'"');created=true;
  await admin.query('CREATE ROLE "'+appName+'" LOGIN PASSWORD \''+password+'\'');appCreated=true;
  await admin.query('CREATE ROLE "'+opName+'" LOGIN PASSWORD \''+password+'\'');opCreated=true;
  migrate();
  owner=new pg.Client({connectionString:scratch.toString()});await owner.connect();
  app=login(appName);await app.connect();op=login(opName);await op.connect();
  await owner.query('GRANT USAGE ON SCHEMA public TO "'+appName+'","'+opName+'"');
  await owner.query('GRANT SELECT, INSERT ON public.review_audit_events TO "'+appName+'"');
  await owner.query('GRANT EXECUTE ON FUNCTION public.purge_expired_review_audit() TO "'+opName+'"');
  const purge=client=>client.query("SELECT public.purge_expired_review_audit() AS deleted");
  const oldCase=randomUUID(),newCase=randomUUID(),staff=randomUUID();
  await owner.query("INSERT INTO public.review_audit_events(case_id,reviewer_user_id,action,created_at) SELECT $1,$2,'id_view',NOW()-INTERVAL '100 days' FROM generate_series(1,501)",[oldCase,staff]);
  await app.query("INSERT INTO public.review_audit_events(case_id,reviewer_user_id,action) VALUES($1,$2,'approved')",[newCase,staff]);
  const count=async()=>Number((await owner.query("SELECT COUNT(*) AS n FROM public.review_audit_events")).rows[0].n);
  assert.equal(await count(),502);
  await deny(purge(app),"42501");
  await deny(purge(owner),"42501");
  await deny(purge(op),"55000");
  await deny(app.query("UPDATE public.review_audit_retention_policy SET enabled=true"),"42501");
  await deny(app.query("DELETE FROM public.review_audit_events"),"42501");
  await deny(owner.query("DELETE FROM public.review_audit_events"),"23514");
  await deny(owner.query("UPDATE public.review_audit_events SET action='declined'"),"23514");
  await deny(owner.query("TRUNCATE public.review_audit_events"),"23514");
  await owner.query('GRANT DELETE ON public.review_audit_events TO "'+opName+'"');
  await deny(op.query("DELETE FROM public.review_audit_events"),"23514");
  await owner.query('REVOKE DELETE ON public.review_audit_events FROM "'+opName+'"');
  // 90 is only a synthetic test fixture, not an approved Tokea retention period.
  await owner.query("UPDATE public.review_audit_retention_policy SET enabled=true,retention_days=90,approval_ref='CI-ONLY',approved_at=NOW()");
  await deny(purge(op),"55000"); // global hold still on
  await owner.query("UPDATE public.review_audit_retention_policy SET legal_hold=false");
  // Failure writing aggregate evidence must roll back the deletion.
  await owner.query("ALTER TABLE public.review_audit_retention_runs ADD CONSTRAINT ci_force_failure CHECK (deleted_count=0)");
  await deny(purge(op),"23514");assert.equal(await count(),502);
  await owner.query("ALTER TABLE public.review_audit_retention_runs DROP CONSTRAINT ci_force_failure");
  assert.equal((await purge(op)).rows[0].deleted,500);assert.equal(await count(),2);
  assert.equal((await purge(op)).rows[0].deleted,1);assert.equal(await count(),1);
  assert.equal((await purge(op)).rows[0].deleted,0);
  const remaining=await owner.query("SELECT case_id,action FROM public.review_audit_events");
  assert.deepEqual(remaining.rows,[{case_id:newCase,action:"approved"}]);
  const evidence=await owner.query("SELECT deleted_count,operator_role,approval_ref FROM public.review_audit_retention_runs ORDER BY deleted_count DESC");
  assert.deepEqual(evidence.rows,[500,1].map(deleted_count=>({deleted_count,operator_role:opName,approval_ref:"CI-ONLY"})));
  await deny(owner.query("DELETE FROM public.review_audit_retention_runs"),"23514");
  await deny(owner.query("UPDATE public.review_audit_retention_runs SET deleted_count=1"),"23514");
  await deny(owner.query("TRUNCATE public.review_audit_retention_runs"),"23514");
  await owner.query("UPDATE public.review_audit_retention_policy SET legal_hold=true");
  await deny(purge(op),"55000");
  migrate();
  assert.equal(await count(),1);
  const policy=await owner.query("SELECT enabled,legal_hold,retention_days FROM public.review_audit_retention_policy");
  assert.deepEqual(policy.rows,[{enabled:true,legal_hold:true,retention_days:90}]);
  assert.equal((await owner.query("SELECT COUNT(*)::int AS n FROM public.review_audit_retention_runs")).rows[0].n,2);
  await deny(purge(op),"55000");
  console.log("PASS: restricted audit retention, hold, batch limit, atomic evidence, recent-record preservation, immutable logs and migration replay.");
}finally{
  for(const client of [app,op,owner])if(client)await client.end().catch(()=>{});
  try{
    if(created)await admin.query('DROP DATABASE "'+name+'" WITH (FORCE)');
    if(opCreated)await admin.query('DROP ROLE "'+opName+'"');
    if(appCreated)await admin.query('DROP ROLE "'+appName+'"');
  }finally{await admin.end();}
}
