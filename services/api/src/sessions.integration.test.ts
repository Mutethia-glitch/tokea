import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { pool } from "./db.js";
import { createSession, createSessionSchema, discoverSessions, getSession, purgeEndedMeetupAreas, distanceLabel, validMeetupTime, takeDownMeetup, myMeetups } from "./sessions.js";
import { cancelRequest, listRequests, requestToJoin } from "./requests.js";
import { decideJoinRequest } from "./decisions.js";
import { getMessages, sendMessage, canShareMeetupLocation, shareMeetupLocation, getChatLocationState, listConversations } from "./messages.js";
import { getInbox } from "./inbox.js";
import { registerDevice } from "./devices.js";

const hasDB=Boolean(process.env.DATABASE_URL);
const host=randomUUID(),guest=randomUUID(),stranger=randomUUID(),other=randomUUID();
let sessionId="",requestId="";
async function insertUser(id:string,name:string) {
  await pool.query("INSERT INTO users(id,display_name,age_verified_at) VALUES($1,$2,NOW())",[id,name]);
}
describe.skipIf(!hasDB)("Native app session/request/chat API service integration",()=>{
  it("validates and discovers a PostgreSQL session without precise coordinates",async()=>{
    await insertUser(host,"Local host");
    await insertUser(guest,"Local guest");
    await insertUser(stranger,"No membership");
    await insertUser(other,"Other member");
    const start=new Date().toISOString();
    const end=new Date(Date.now()+3*60*60*1000).toISOString();
    const created=await createSession(host,{title:"Muratina meet & greet",category:"Muratina",
      neighbourhood:"Kileleshwa",guestCapacity:2,startsAt:start,endsAt:end});
    sessionId=created.id;
    const discovered=await discoverSessions(guest,{category:"Muratina"});
    const found=discovered.find(s=>s.id===sessionId);
    expect(found?.seatsLeft).toBe(2);
    expect(found?.hostName).toBe("Local host");
    expect(JSON.stringify(found)).not.toMatch(/latitude|longitude|gps|coordinates/i);
    expect((await getSession(guest,sessionId)).category).toBe("Muratina");
    expect((await discoverSessions(guest,{category:"Vodka"})).some(s=>s.id===sessionId)).toBe(false);
  });
  it("ranks custom meetup areas privately and permits only the host to take down a post",async()=>{
    const startsAt=new Date().toISOString(),endsAt=new Date(Date.now()+3_600_000).toISOString();
    const input={title:"Local public meetup",category:"Tea" as const,neighbourhood:"Kikuyu",guestCapacity:2,startsAt,endsAt};
    const near=await createSession(host,createSessionSchema.parse({...input,area:{latitude:-1.25001,longitude:36.66002}}));
    const far=await createSession(host,createSessionSchema.parse({...input,neighbourhood:"Ruiru",area:{latitude:-1.15,longitude:36.96}}));
    const listed=await discoverSessions(stranger,{category:"Tea",viewer:{latitude:-1.25,longitude:36.66}});
    expect(listed.findIndex(s=>s.id===near.id)).toBeLessThan(listed.findIndex(s=>s.id===far.id));
    expect(listed.find(s=>s.id===near.id)?.distanceLabel).toBe("<0.3km away");
    expect(listed.find(s=>s.id===near.id)?.hostVerified).toBe(true);
    expect(JSON.stringify(listed)).not.toMatch(/latitude|longitude|area_lat_cell|area_lon_cell|coordinates|distance_km/i);
    expect((await myMeetups(host)).some(s=>s.id===near.id)).toBe(true);
    await expect(takeDownMeetup(stranger,near.id)).rejects.toMatchObject({status:403});
    const join=await requestToJoin(stranger,near.id,{partySize:1,intro:"Synthetic"});
    await takeDownMeetup(host,near.id);
    await takeDownMeetup(host,near.id);
    expect((await listRequests(stranger)).sent.find(r=>r.id===join.requestId)?.status).toBe("cancelled");
    expect((await getInbox(stranger)).filter(n=>n.kind==="session_cancelled")).toHaveLength(1);
    expect((await discoverSessions(stranger,{})).some(s=>s.id===near.id)).toBe(false);
    expect((await pool.query("SELECT area_lat_cell,area_lon_cell FROM sessions WHERE id=$1",[near.id])).rows[0]).toEqual({area_lat_cell:null,area_lon_cell:null});
    await pool.query("UPDATE sessions SET starts_at=NOW()-INTERVAL '2 hours',ends_at=NOW()-INTERVAL '1 hour' WHERE id=$1",[far.id]);
    await purgeEndedMeetupAreas();
    expect((await pool.query("SELECT area_lat_cell,area_lon_cell FROM sessions WHERE id=$1",[far.id])).rows[0]).toEqual({area_lat_cell:null,area_lon_cell:null});
  });
  it("keeps the venue private until host sends it to accepted chat members",async()=>{
    const start=new Date().toISOString();
    const mapped=await createSession(host,createSessionSchema.parse({title:"Synthetic private venue",bio:"Down to meet new friends",category:"Coffee",neighbourhood:"Westlands",guestCapacity:3,startsAt:start,endsAt:new Date(Date.now()+3_600_000).toISOString(),
      area:{latitude:-1.27,longitude:36.81},venue:{name:"Synthetic public venue",latitude:-1.270123,longitude:36.810456}}));
    const id=mapped.id;
    const publicView=await getSession(stranger,id);
    expect(publicView.bio).toBe("Down to meet new friends");
    expect(JSON.stringify(publicView)).not.toMatch(/Synthetic public venue|1\.270123|36\.810456|latitude|longitude/);
    expect(await canShareMeetupLocation(host,id)).toBe(true);
    expect((await listConversations(host)).some(s=>s.sessionId===id&&s.isHost)).toBe(true);
    expect((await listConversations(stranger)).some(s=>s.sessionId===id)).toBe(false);
    const req=await requestToJoin(stranger,id,{partySize:1,intro:"Synthetic"});
    await expect(getMessages(stranger,id)).rejects.toMatchObject({status:403});
    await decideJoinRequest(host,id,req.requestId,"accepted");
    expect(await canShareMeetupLocation(host,id)).toBe(true);
    expect(await getMessages(stranger,id)).toEqual([]);
    await expect(shareMeetupLocation(stranger,id)).rejects.toMatchObject({status:403});
    await shareMeetupLocation(host,id);await shareMeetupLocation(host,id);
    const messages=await getMessages(stranger,id);
    expect(messages).toHaveLength(1);
    expect(messages[0]?.location).toEqual({name:"Synthetic public venue",latitude:-1.270123,longitude:36.810456});
    expect((await getInbox(stranger)).every(n=>!n.body.includes("36.810456"))).toBe(true);
    await expect(getMessages(other,id)).rejects.toMatchObject({status:403});
    await takeDownMeetup(host,id);
    expect((await pool.query("SELECT 1 FROM session_meetup_places WHERE session_id=$1",[id])).rowCount).toBe(0);
    await expect(getMessages(stranger,id)).rejects.toMatchObject({status:403});
  });
  it("shares a host-entered venue name and area without provider coordinates",async()=>{
    const start=new Date().toISOString();
    const named=await createSession(host,createSessionSchema.parse({title:"Coffee with friends",category:"Coffee",neighbourhood:"Westlands",guestCapacity:2,startsAt:start,endsAt:new Date(Date.now()+3_600_000).toISOString(),venue:{name:"Synthetic Java House"}}));
    expect(JSON.stringify(await getSession(other,named.id))).not.toContain("Synthetic Java House");
    expect(await canShareMeetupLocation(host,named.id)).toBe(true);
    await sendMessage(host,named.id,"Welcome to the group");
    await shareMeetupLocation(host,named.id);
    expect((await listConversations(host)).find(s=>s.sessionId===named.id)?.lastMessage).toBe("Meeting location shared");
    const req=await requestToJoin(other,named.id,{partySize:1,intro:"Synthetic"});
    expect((await listRequests(host)).incoming.find(r=>r.id===req.requestId)?.canAccept).toBe(true);
    expect((await listRequests(other)).sent.find(r=>r.id===req.requestId)?.chatAvailable).toBe(false);
    expect((await listConversations(other)).some(s=>s.sessionId===named.id)).toBe(false);
    await expect(getMessages(other,named.id)).rejects.toMatchObject({status:403});
    await decideJoinRequest(host,named.id,req.requestId,"accepted");
    expect((await listRequests(other)).sent.find(r=>r.id===req.requestId)?.chatAvailable).toBe(true);
    expect((await getMessages(other,named.id)).map(m=>m.text)).toEqual(["Welcome to the group","Meeting location shared"]);
    expect((await listConversations(other)).some(s=>s.sessionId===named.id&&!s.isHost)).toBe(true);
    await shareMeetupLocation(host,named.id);
    expect((await getChatLocationState(host,named.id)).locationStatus).toBe("shared");
    const late=await requestToJoin(guest,named.id,{partySize:1,intro:"Late arrival"});
    await expect(getChatLocationState(guest,named.id)).rejects.toMatchObject({status:403});
    await decideJoinRequest(host,named.id,late.requestId,"accepted");
    expect((await getMessages(guest,named.id)).map(m=>m.text)).toEqual(["Welcome to the group","Meeting location shared"]);
    expect((await getChatLocationState(guest,named.id)).sharedLocation).toEqual({name:"Synthetic Java House",areaLabel:"Westlands"});
    // A busy group must keep its meeting location available outside the newest page.
    await pool.query("INSERT INTO session_messages(session_id,author_user_id,message_text,created_at) SELECT $1,$2,'Synthetic history '||n,NOW()+n*INTERVAL '1 millisecond' FROM generate_series(1,55) n",[named.id,host]);
    const recent=await getMessages(guest,named.id);
    expect(recent).toHaveLength(50);
    const older=await getMessages(guest,named.id,recent[0]!.id);
    expect(older).toHaveLength(7);
    expect(older[0]?.text).toBe("Welcome to the group");
    expect((await getChatLocationState(guest,named.id)).sharedLocation?.name).toBe("Synthetic Java House");
    expect(older.find(m=>"location" in m)?.location).toEqual({name:"Synthetic Java House",areaLabel:"Westlands"});
    expect(createSessionSchema.safeParse({title:"Incomplete pin",category:"Coffee",neighbourhood:"Westlands",guestCapacity:2,startsAt:start,endsAt:new Date(Date.now()+3_600_000).toISOString(),venue:{name:"Synthetic venue",latitude:-1.2}}).success).toBe(false);
    await takeDownMeetup(host,named.id);
    expect((await pool.query("SELECT 1 FROM session_meetup_places WHERE session_id=$1",[named.id])).rowCount).toBe(0);
  });
  it("notifies host on joining; protects the chat until approval",async()=>{
    await registerDevice(host,`ExpoPushToken[host_${host.replaceAll("-","")}]`,"android");
    const result=await requestToJoin(guest,sessionId,{partySize:1,intro:"I'd love to join."});
    requestId=result.requestId;
    expect(result.status).toBe("pending");
    expect((await getInbox(host)).some(n=>n.kind==="request_received"&&n.id===result.notificationId)).toBe(true);
    const requestList=await listRequests(host);
    expect(requestList.incoming.some(r=>r.id===requestId)).toBe(true);
    expect((await listRequests(guest)).sent.some(r=>r.id===requestId)).toBe(true);
    await expect(getMessages(guest,sessionId)).rejects.toMatchObject({status:403});
    await expect(sendMessage(stranger,sessionId,"Hello")).rejects.toMatchObject({status:403});
    await expect(requestToJoin(guest,sessionId,{partySize:1,intro:"Again"})).rejects.toMatchObject({status:409});
    const pushed=await pool.query<{n:number}>("SELECT COUNT(*)::int AS n FROM push_deliveries WHERE notification_id=$1",[result.notificationId]);
    expect(pushed.rows[0]?.n).toBe(1);
  });
  it("allows accepted participants to chat; hides message contents from notification bodies",async()=>{
    await decideJoinRequest(host,sessionId,requestId,"accepted");
    expect((await getChatLocationState(host,sessionId)).locationStatus).toBe("missing");
    await expect(shareMeetupLocation(guest,sessionId,"Not host")).rejects.toMatchObject({status:403});
    await shareMeetupLocation(host,sessionId,"Synthetic old meetup venue");
    expect((await getChatLocationState(guest,sessionId)).sharedLocation?.name).toBe("Synthetic old meetup venue");
    const sent=await sendMessage(guest,sessionId,"Meeting at a public venue.");
    expect(sent.text).toBe("Meeting at a public venue.");
    const messages=await getMessages(host,sessionId);
    expect(messages.map(m=>m.id)).toContain(sent.id);
    await expect(getMessages(stranger,sessionId)).rejects.toMatchObject({status:403});
    const inbox=await getInbox(host);
    expect(inbox.some(n=>n.kind==="new_message"&&n.body==="You have a new message in Tokea.")).toBe(true);
    expect(inbox.every(n=>!n.body.includes("Meeting at"))).toBe(true);
    expect((await discoverSessions(guest,{})).find(s=>s.id===sessionId)?.seatsLeft).toBe(1);
  });
  it("declines requests, prevents accepting expired meetups, and keeps closed host history read-only",async()=>{
    const start=new Date().toISOString(),end=new Date(Date.now()+3_600_000).toISOString();
    const s=await createSession(host,{title:"Synthetic expiry",category:"Tea",neighbourhood:"Westlands",guestCapacity:2,startsAt:start,endsAt:end});
    const declined=await requestToJoin(other,s.id,{partySize:1,intro:"Synthetic decline"});
    await decideJoinRequest(host,s.id,declined.requestId,"declined");
    expect((await listRequests(other)).sent.find(r=>r.id===declined.requestId)?.status).toBe("declined");
    await expect(getMessages(other,s.id)).rejects.toMatchObject({status:403});
    const pending=await requestToJoin(stranger,s.id,{partySize:1,intro:"Synthetic expiry"});
    await sendMessage(host,s.id,"Host history");
    await pool.query("UPDATE sessions SET starts_at=NOW()-INTERVAL '2 hours',ends_at=NOW()-INTERVAL '1 hour' WHERE id=$1",[s.id]);
    expect((await listRequests(host)).incoming.find(r=>r.id===pending.requestId)?.canAccept).toBe(false);
    await expect(decideJoinRequest(host,s.id,pending.requestId,"accepted")).rejects.toMatchObject({status:409});
    expect((await listConversations(host)).find(r=>r.sessionId===s.id)?.chatOpen).toBe(false);
    await expect(sendMessage(host,s.id,"Closed")).rejects.toMatchObject({status:409});
  });
  it("cancels pending requests and respects blocks",async()=>{
    const request=await requestToJoin(other,sessionId,{partySize:1,intro:"Joining too"});
    await cancelRequest(other,request.requestId);
    expect((await listRequests(other)).sent.find(r=>r.id===request.requestId)?.status).toBe("cancelled");
    await pool.query("INSERT INTO user_blocks(blocker_user_id,blocked_user_id) VALUES($1,$2)",[guest,host]);
    expect((await discoverSessions(guest,{})).some(s=>s.id===sessionId)).toBe(false);
    await expect(sendMessage(guest,sessionId,"Should be blocked")).rejects.toMatchObject({status:403});
  });
});
afterAll(async()=>{if(hasDB)await pool.end();});

describe("EAT meetup boundaries",()=>{
  it("requires today's start and permits a finish after midnight",()=>{
    const now=Date.parse("2026-12-09T20:00:00Z");
    expect(validMeetupTime("2026-12-09T20:30:00Z","2026-12-09T22:00:00Z",now)).toBe(true);
    expect(validMeetupTime("2026-12-09T21:00:00Z","2026-12-09T22:00:00Z",now)).toBe(false);
    expect(distanceLabel(0.29)).toBe("<0.3km away");
  });
});
