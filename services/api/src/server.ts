import { createServer } from "node:http";
import { pool } from "./db.js";
import { route } from "./routes.js";
import { processPushBatch } from "./worker.js";
import { checkPushReceipts } from "./push-receipts.js";
import { prepareStore } from "./private-photos.js";
import { purgeExpiredVerificationPhotos } from "./verification.js";
import { purgeFinishedInvitations } from "./admin-invites.js";
import { purgeEndedMeetupAreas } from "./sessions.js";
import { purgeFinishedStaffSessions } from "./staff-sessions.js";
import { drainProfilePhotoDeletions,sweepProfilePhotoOrphans,prepareProfilePhotos } from "./profile-photos.js";

const port=Number(process.env.PORT||"4400");
if(process.env.VERIFICATION_UPLOADS_ENABLED==="true")await prepareStore();
try{
  if(await prepareProfilePhotos())console.log("Profile photo sync ready.");
  else console.log("Profile photo sync disabled; production requires managed configuration.");
}catch{console.error("Profile photo setup unavailable. Preserve the original key and check server configuration.");process.env.PROFILE_PHOTOS_ENABLED="false";}
const server=createServer((req,res)=>{void route(req,res);});
server.requestTimeout=10_000;
server.headersTimeout=15_000;
// Local development only. Do not expose private ID images to a LAN or public network.
server.listen(port,"127.0.0.1",()=>console.log(`Tokea API at http://127.0.0.1:${port}`));
let worker:ReturnType<typeof setInterval>|null=null;
let sendingPush=false,checkingReceipts=false;
let receiptWorker:ReturnType<typeof setInterval>|null=null;
if(process.env.ENABLE_PUSH_WORKER==="true"){
  if(!process.env.EXPO_ACCESS_TOKEN)throw Error("EXPO_ACCESS_TOKEN required for push worker.");
  worker=setInterval(()=>{if(sendingPush)return;sendingPush=true;void processPushBatch().catch(()=>console.error("Push worker error")).finally(()=>{sendingPush=false;});},5000);
  receiptWorker=setInterval(()=>{if(checkingReceipts)return;checkingReceipts=true;void checkPushReceipts().catch(()=>console.error("Push receipt check failed")).finally(()=>{checkingReceipts=false;});},120_000);
}
// The retention worker stays active when new uploads are disabled.
// Old pending documents must still expire and be deleted after restart.
let photoCleanup:ReturnType<typeof setInterval>|null=null;
await purgeExpiredVerificationPhotos().catch(e=>
  console.error("Initial identity-document cleanup needs attention",e));
photoCleanup=setInterval(()=>void purgeExpiredVerificationPhotos()
  .catch(e=>console.error("Identity document expiration cleanup error",e)),30_000);
void purgeEndedMeetupAreas().catch(()=>console.error("Meetup area cleanup needs attention"));
void purgeFinishedInvitations().catch(e=>console.error("Invite cleanup error",e));
void purgeFinishedStaffSessions().catch(()=>console.error("Staff session cleanup needs attention"));
const inviteCleanup=setInterval(()=>void Promise.all([purgeFinishedInvitations(),purgeFinishedStaffSessions(),purgeEndedMeetupAreas()])
  .catch(()=>console.error("Invitation or staff session cleanup needs attention")),60_000);
const avatarCleanup=setInterval(()=>void (async()=>{
  if(process.env.PROFILE_PHOTOS_ENABLED==="true"){
    await drainProfilePhotoDeletions();
    await sweepProfilePhotoOrphans();
  }
})().catch(e=>console.error("Profile photo cleanup error",e)),300_000);
async function stop(){
  if(worker)clearInterval(worker);
  if(receiptWorker)clearInterval(receiptWorker);
  if(photoCleanup)clearInterval(photoCleanup);
  clearInterval(inviteCleanup);
  clearInterval(avatarCleanup);
  server.close();
  await pool.end();
}
process.once("SIGINT",()=>void stop());
process.once("SIGTERM",()=>void stop());
