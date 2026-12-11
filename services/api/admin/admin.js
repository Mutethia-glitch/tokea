"use strict";
let token="",selected="",objectUrls=[],currentInvitation="";
const $=id=>document.getElementById(id);
async function api(path,method="GET",data){
  const requestToken=token;
  const headers={Authorization:"Bearer "+requestToken};
  if(data)headers["Content-Type"]="application/json";
  const response=await fetch(path,{method,headers,cache:"no-store",
    ...(data?{body:JSON.stringify(data)}:{})});
  if(requestToken!==token)throw Error("Staff session changed.");
  if(response.status===401||response.status===403){
    signOut();throw Error("Staff access expired or unavailable. Sign in again.");
  }
  if(!response.ok){
    let message="Something went wrong. Please try again.";
    try{const j=await response.json();if(typeof j.error==="string")message=j.error;}catch{}
    throw Error(message);
  }
  return response.json();
}
function cleanupImages(){
  for(const u of objectUrls)URL.revokeObjectURL(u);
  objectUrls=[];
  $("id-image").removeAttribute("src");
  $("selfie-image").removeAttribute("src");
}
function asBase64Url(bytes){
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}
async function beginLogin(){
  $("sign-error").textContent="";
  try{
    const cfg=await (await fetch("/v1/admin/auth/config",{cache:"no-store"})).json();
    if(!cfg.authorizeUrl)throw Error(cfg.error||"Team sign-in isn't available yet. Please contact the Tokea owner.");
    const verifier=asBase64Url(crypto.getRandomValues(new Uint8Array(32)));
    const state=asBase64Url(crypto.getRandomValues(new Uint8Array(20)));
    const nonce=asBase64Url(crypto.getRandomValues(new Uint8Array(20)));
    const challenge=asBase64Url(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(verifier))));
    sessionStorage.setItem("tokea_staff_oauth",JSON.stringify({verifier,state,nonce,expires:Date.now()+300_000}));
    const url=new URL(cfg.authorizeUrl);
    url.searchParams.set("client_id",cfg.clientId);
    url.searchParams.set("response_type","code");
    url.searchParams.set("redirect_uri",cfg.redirectUri);
    url.searchParams.set("scope",cfg.scope||"openid email");
    url.searchParams.set("state",state);
    url.searchParams.set("nonce",nonce);
    url.searchParams.set("code_challenge",challenge);
    url.searchParams.set("code_challenge_method","S256");
    location.assign(url.toString());
  }catch(e){$("sign-error").textContent=e.message;}
}
function signOut(){
  cleanupImages();token="";selected="";sessionStorage.removeItem("tokea_staff_oauth");
  $("review").hidden=true;$("queue").replaceChildren();$("audit-list").replaceChildren();
  $("review-title").textContent="";$("reason").value="";
  $("workspace").hidden=true;$("sign-in").hidden=false;
  $("staff-navigation").hidden=true;$("sign-out").hidden=true;$("role-chip").hidden=true;
  $("team-nav").hidden=true;$("invite-section").hidden=true;
  $("audit-nav").hidden=true;$("audit-section").hidden=true;
}
async function loadAudit(){
  $("audit-state").textContent="Loading recent activity…";
  const data=await api("/v1/admin/review-audit?limit=20");
  const events=Array.isArray(data.events)?data.events:[];
  $("audit-list").replaceChildren();
  for(const event of events){
    const item=document.createElement("li");item.className="audit-record";
    const info=document.createElement("div");info.className="audit-details";
    const action=document.createElement("strong");
    const labels={id_view:"Viewed government ID",selfie_view:"Viewed selfie",
      approved:"Age approved",declined:"Application declined"};
    action.textContent=labels[event.action]||"Review action";
    const id=document.createElement("small");
    id.textContent="Case "+String(event.caseId||"").slice(0,8)+
      " · Staff "+String(event.reviewerId||"").slice(0,8);
    info.append(action,id);
    const date=document.createElement("time");date.className="audit-time";
    date.textContent=new Date(event.createdAt).toLocaleString();
    item.append(info,date);$("audit-list").append(item);
  }
  $("audit-empty").hidden=events.length>0;
  $("audit-state").textContent="";
}
async function loadQueue(){
  $("state").textContent="Loading applications…";
  const data=await api("/v1/admin/verifications");
  if(selected && !data.submissions.some(item=>item.id===selected)){
    cleanupImages();$("review").hidden=true;selected="";
  }
  $("queue").replaceChildren();
  const total=data.submissions.length;
  $("pending-count").textContent=String(total);
  $("queue-count").textContent=total===1?"1 pending":total+" pending";
  $("queue-empty").hidden=total>0;
  $("last-updated").textContent="Last updated "+new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"});
  $("state").textContent="";
  for(const item of data.submissions){
    const card=document.createElement("article");card.className="application-row";
    const person=document.createElement("div");person.className="application-person";
    const avatar=document.createElement("div");avatar.className="application-avatar";
    avatar.setAttribute("aria-hidden","true");
    avatar.textContent=(item.displayName||"Member").trim().slice(0,2).toUpperCase();
    const details=document.createElement("div");details.className="application-meta";
    const name=document.createElement("strong");name.textContent=item.displayName;
    const date=document.createElement("p");
    date.textContent="Submitted "+new Date(item.submittedAt).toLocaleString();
    details.append(name,date);person.append(avatar,details);card.append(person);
    const btn=document.createElement("button");btn.type="button";
    btn.className="button button-outline";btn.textContent="Review application";
    btn.onclick=()=>openReview(item).catch(e=>$("state").textContent=e.message);
    card.append(btn);$("queue").append(card);
  }
}
async function photo(id,kind){
  const requestToken=token;
  const response=await fetch("/v1/admin/verifications/"+id+"/photos/"+kind,{
    headers:{Authorization:"Bearer "+requestToken},cache:"no-store"});
  if(requestToken!==token)throw Error("Staff session changed.");
  if(response.status===401||response.status===403){signOut();throw Error("Staff access expired or unavailable.");}
  if(!response.ok)throw Error("These photos are no longer available. The application may already be reviewed.");
  const blob=await response.blob();
  if(requestToken!==token||selected!==id)throw Error("Staff session or review changed.");
  const url=URL.createObjectURL(blob);objectUrls.push(url);return url;
}
async function openReview(item){
  cleanupImages();selected=item.id;$("review").hidden=false;
  $("review-title").textContent="Review "+item.displayName;
  $("review-error").textContent="";$("reason").value="";
  try{
    const results=await Promise.all([photo(item.id,"id"),photo(item.id,"selfie")]);
    $("id-image").src=results[0];$("selfie-image").src=results[1];
    $("review").scrollIntoView({behavior:"smooth"});
  }catch(e){cleanupImages();$("review").hidden=true;throw e;}
}
async function decide(decision){
  const reason=$("reason").value.trim();
  if(decision==="declined"&&reason.length<5){
    $("review-error").textContent="Tell the applicant what they should correct.";return;
  }
  for(const id of ["approve","decline"])$(id).disabled=true;
  try{
    await api("/v1/admin/verifications/"+selected+"/decision","POST",
      decision==="declined"?{decision,reason}:{decision});
    cleanupImages();$("review").hidden=true;selected="";
    await loadQueue();
    if(!$("audit-section").hidden)void loadAudit().catch(e=>$("audit-state").textContent=e.message);
    $("state").textContent=decision==="verified"?"Age approved. Applicant notified.":"Application declined. Applicant notified.";
  }catch(e){$("review-error").textContent=e.message;}
  finally{for(const id of ["approve","decline"])$(id).disabled=false;}
}
async function afterLogin(){
  if(currentInvitation){
    await api("/v1/admin/invitations/accept","POST",{token:currentInvitation});
    currentInvitation="";sessionStorage.removeItem("tokea_staff_invite");
  }
  await loadQueue();$("sign-in").hidden=true;$("workspace").hidden=false;
  $("staff-navigation").hidden=false;$("sign-out").hidden=false;$("role-chip").hidden=false;
  // Owner-only invitation capabilities are determined by the API.
  try{
    const role=await api("/v1/admin/me");
    const isOwner=role.role==="owner";
    $("role-chip").textContent=isOwner?"Owner":"Reviewer";
    $("stat-role").textContent=isOwner?"Owner":"Reviewer";
    $("invite-section").hidden=!isOwner;$("team-nav").hidden=!isOwner;
    $("audit-section").hidden=!isOwner;$("audit-nav").hidden=!isOwner;
    if(isOwner)void loadAudit().catch(e=>$("audit-state").textContent=e.message);
  }catch{
    $("invite-section").hidden=true;$("team-nav").hidden=true;
    $("audit-section").hidden=true;$("audit-nav").hidden=true;
    signOut();$("sign-error").textContent="Staff access could not be verified. Sign in again.";
  }
}
async function returnFromLogin(){
  const search=new URLSearchParams(location.search),code=search.get("code"),state=search.get("state");
  if(!code)return;
  history.replaceState(null,"",location.pathname);
  const saved=sessionStorage.getItem("tokea_staff_oauth");
  sessionStorage.removeItem("tokea_staff_oauth");
  if(!saved)throw Error("Sign-in expired. Please try again.");
  const attempt=JSON.parse(saved);
  if(!state||state!==attempt.state||Date.now()>attempt.expires)
    throw Error("Sign-in expired. Please try again.");
  const response=await fetch("/v1/admin/auth/exchange",{
    method:"POST",headers:{"content-type":"application/json"},
    body:JSON.stringify({code,verifier:attempt.verifier,nonce:attempt.nonce}),cache:"no-store"});
  const result=await response.json();
  if(!response.ok||!result.accessToken)throw Error(result.error||"Sign-in could not be completed.");
  token=result.accessToken;
  const issued=token;
  setTimeout(()=>{if(token===issued){signOut();$("sign-error").textContent="Staff session expired. Sign in again.";}},15*60*1000);
  await afterLogin();
}
$("connect").onclick=()=>void beginLogin();
$("refresh").onclick=()=>loadQueue().catch(e=>$("state").textContent=e.message);
$("audit-refresh").onclick=()=>loadAudit().catch(e=>$("audit-state").textContent=e.message);
$("sign-out").onclick=async()=>{
  const previous=token;signOut();
  if(previous){try{
    const response=await fetch("/v1/admin/auth/sign-out",{method:"POST",headers:{Authorization:"Bearer "+previous},cache:"no-store"});
    if(!response.ok&&response.status!==401)throw Error("Sign-out not confirmed");
  }catch{$("sign-error").textContent="Local sign-out complete; server revocation could not be confirmed. Session expires within 15 minutes.";}}
};
setInterval(()=>{
  if(token && !$("workspace").hidden)void loadQueue()
    .catch(e=>{$("state").textContent=e.message;});
},20_000);
$("approve").onclick=()=>void decide("verified");
$("decline").onclick=()=>void decide("declined");
$("close").onclick=()=>{cleanupImages();$("review").hidden=true;selected="";};
async function sendInvite(){
  $("invite-state").textContent="";
  const email=$("invite-email").value.trim();
  if(!email.includes("@")){$("invite-state").textContent="Enter a valid email address.";return;}
  try{
    await api("/v1/admin/invitations","POST",{email});
    $("invite-email").value="";$("invite-state").textContent="Invitation sent. Your colleague will receive an email.";
  }catch(e){$("invite-state").textContent=e.message;}
}
$("send-invite").onclick=()=>void sendInvite();
$("invite-email").addEventListener("keydown",event=>{
  if(event.key==="Enter"){event.preventDefault();void sendInvite();}
});
// Keep the active navigation marker aligned with the section the reviewer chooses.
for(const link of document.querySelectorAll(".side-nav .nav-item")){
  link.addEventListener("click",()=>{
    for(const other of document.querySelectorAll(".side-nav .nav-item")){
      const active=other===link;
      other.classList.toggle("active",active);
      if(active)other.setAttribute("aria-current","page");
      else other.removeAttribute("aria-current");
    }
  });
}
if(location.hash.startsWith("#invite=")){
  currentInvitation=decodeURIComponent(location.hash.slice(8));
  sessionStorage.setItem("tokea_staff_invite",currentInvitation);
  history.replaceState(null,"",location.pathname+location.search);
}else currentInvitation=sessionStorage.getItem("tokea_staff_invite")||"";
void returnFromLogin().catch(e=>{$("sign-error").textContent=e.message;token="";});
window.addEventListener("pagehide",cleanupImages);
