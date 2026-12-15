// No email in --check or --status. --run uses explicit local email opt-in only.
import { mkdir,readFile,writeFile,rename,rm } from "node:fs/promises";
import { join } from "node:path";
import { homedir } from "node:os";
import { randomUUID } from "node:crypto";
import nodemailer from "nodemailer";
import { collectHealth,localDbUrl,safeIssues,freshTime,deliverTransition,eventText } from "./health-monitor-core.mjs";

const root=join(process.env.LOCALAPPDATA||join(homedir(),".local","state"),"Tokea");
const dir=join(root,"monitoring"),path=join(dir,"status.json"),lock=join(dir,"run.lock");
const heartbeatPath=join(root,"retention","status.json");
async function readState(){
  try{const s=JSON.parse(await readFile(path,"utf8"));return s.version===1?s:null;}catch{return null;}
}
async function record(state){
  const temp=join(dir,"status-"+randomUUID()+".tmp");
  try{await writeFile(temp,JSON.stringify(state,null,2)+"\n",{mode:0o600,flag:"wx"});await rename(temp,path);}
  finally{await rm(temp,{force:true});}
}
function print(issues){
  if(issues.length)for(const issue of issues)console.error("ALERT:",issue);
  else console.log("PASS: all local operational checks healthy.");
}
async function sendEmail(event){
  // Deliberately limited to the existing local Gmail SMTP configuration.
  // No actual delivery in CI; no default/inferred recipient.
  if(process.env.CI==="true")throw Error("CI cannot send live mail");
  const {SMTP_HOST,SMTP_PORT,SMTP_USER,SMTP_PASSWORD,ADMIN_INVITES_FROM,MONITOR_EMAIL_TO}=process.env;
  const email=/^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,63}$/;
  if(SMTP_HOST!=="smtp.gmail.com"||SMTP_PORT!=="465"||!SMTP_USER||!SMTP_PASSWORD||
    !email.test(ADMIN_INVITES_FROM||"")||!email.test(MONITOR_EMAIL_TO||""))throw Error("Invalid explicit email settings");
  const transport=nodemailer.createTransport({host:SMTP_HOST,port:465,secure:true,
    auth:{user:SMTP_USER,pass:SMTP_PASSWORD},tls:{rejectUnauthorized:true},
    connectionTimeout:5000,greetingTimeout:5000,socketTimeout:10000});
  try{
    const r=await transport.sendMail({from:ADMIN_INVITES_FROM,to:MONITOR_EMAIL_TO,
      subject:"Tokea local monitor "+event.kind,text:eventText(event)});
    if(!r.accepted?.length||r.rejected?.length)throw Error("SMTP did not accept recipient");
  }finally{transport.close();}
}
async function main(){
  const mode=process.argv[2];
  if(mode==="--status"){
    const s=await readState(),issues=safeIssues(s?.issues);
    if(!s||!issues||!freshTime(s.finishedAt)||s.deliveryFailed){
      console.error("ALERT: monitor status missing, stale, invalid or alert delivery failed.");return 1;
    }
    console.log("Last monitor completion:",s.finishedAt);print(issues);
    console.log("Email delivery:",s.emailEnabled?"enabled":"disabled (local preview only)");
    return issues.length?1:0;
  }
  if(!["--check","--run"].includes(mode))throw Error("Use --check, --run or --status");
  // Fail before reading or writing monitoring state for a nonlocal DB.
  localDbUrl();
  if(mode==="--check"){
    const issues=await collectHealth({heartbeatPath});
    print(issues);console.log("Read-only check; no alert sent.");return issues.length?1:0;
  }
  if(process.env.CI==="true")throw Error("CI must use synthetic monitor regression");
  await mkdir(dir,{recursive:true,mode:0o700});
  // A crash leaves a visible stale lock rather than allowing overlapping sends.
  await mkdir(lock,{mode:0o700});
  try{
    const previous=await readState(),issues=await collectHealth({heartbeatPath});
    const enabled=process.env.MONITOR_EMAIL_ENABLED==="true";
    const key=enabled?"delivered":"previewed";
    const sent=await deliverTransition(previous?.[key],issues,enabled?sendEmail:
      async(event)=>console.log("LOCAL ALERT PREVIEW:",eventText(event)));
    await record({version:1,finishedAt:new Date().toISOString(),issues,emailEnabled:enabled,
      deliveryFailed:sent.failed,delivered:enabled?sent.state:previous?.delivered??null,
      previewed:enabled?previous?.previewed??null:sent.state});
    print(issues);
    if(sent.failed)console.error("ALERT: monitoring email delivery failed; transition will retry.");
    return issues.length||sent.failed?1:0;
  }finally{await rm(lock,{recursive:true,force:true});}
}
try{process.exitCode=await main();}
catch{console.error("ALERT: local monitor could not complete (configuration, lock or state failure).");process.exitCode=1;}
