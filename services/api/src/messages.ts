import { z } from "zod";
import type { PoolClient } from "pg";
import { pool } from "./db.js";
import { ApiError } from "./auth.js";
import { uuidPattern } from "./sessions.js";
import { enqueueNotice } from "./notice.js";

export const messageSchema=z.object({text:z.string().trim().min(1).max(500)}).strict();
type MessageRow={id:string;session_id:string;author_user_id:string;author_name:string;message_text:string;created_at:Date;venue_name?:string|null;venue_area?:string|null;latitude?:number|null;longitude?:number|null};

async function canAccess(db:PoolClient,actorId:string,sessionId:string,write:boolean) {
  if(!uuidPattern.test(sessionId))throw new ApiError(400,"Invalid session ID.");
  const info=await db.query<{host_user_id:string;status:string;ends_at:Date}>(
    `SELECT host_user_id,status,ends_at FROM sessions WHERE id=$1${write?" FOR UPDATE":""}`,[sessionId]);
  const session=info.rows[0];
  if(!session)throw new ApiError(404,"Session not found.");
  if(write&&(session.status!=="open"||session.ends_at.getTime()<=Date.now()))
    throw new ApiError(409,"Chat is closed for this session.");
  const block=await db.query<{blocked:boolean}>(`SELECT EXISTS(
    SELECT 1 FROM user_blocks WHERE
      (blocker_user_id=$1 AND blocked_user_id=$2) OR
      (blocker_user_id=$2 AND blocked_user_id=$1)) AS blocked`,[actorId,session.host_user_id]);
  if(block.rows[0]?.blocked)throw new ApiError(403,"This chat is unavailable.");
  if(session.host_user_id!==actorId) {
    const accepted=await db.query(`SELECT 1 FROM join_requests WHERE session_id=$1 AND applicant_user_id=$2 AND status='accepted'`,
      [sessionId,actorId]);
    if(!accepted.rowCount)throw new ApiError(403,"Accepted session membership required.");
  }
  return session.host_user_id;
}
const asDto=(m:MessageRow)=>({id:m.id,sessionId:m.session_id,authorId:m.author_user_id,
  authorName:m.author_name,text:m.message_text,createdAt:m.created_at,
  ...(m.venue_name!=null?{location:m.latitude!=null&&m.longitude!=null?{name:m.venue_name,latitude:m.latitude,longitude:m.longitude}:{name:m.venue_name,areaLabel:m.venue_area??""}}:{})});

export async function getMessages(actorId:string,sessionId:string) {
  const db=await pool.connect();
  try {
    await canAccess(db,actorId,sessionId,false);
    const result=await db.query<MessageRow>(`SELECT * FROM (
      SELECT m.id,m.session_id,m.author_user_id,u.display_name AS author_name,
        m.message_text,m.created_at,p.venue_name,p.latitude,p.longitude,s.neighbourhood AS venue_area
      FROM session_messages m JOIN users u ON u.id=m.author_user_id
      JOIN sessions s ON s.id=m.session_id
      LEFT JOIN session_meetup_places p ON p.shared_message_id=m.id AND p.session_id=s.id
        AND s.status='open' AND s.ends_at>NOW()
        AND (s.host_user_id=$2 OR EXISTS(SELECT 1 FROM join_requests r JOIN users a ON a.id=r.applicant_user_id
          WHERE r.session_id=s.id AND r.applicant_user_id=$2 AND r.status='accepted' AND a.is_active AND a.age_verified_at IS NOT NULL))
        AND NOT EXISTS(SELECT 1 FROM user_blocks b WHERE
          (b.blocker_user_id=$2 AND b.blocked_user_id=s.host_user_id) OR (b.blocker_user_id=s.host_user_id AND b.blocked_user_id=$2))
      WHERE m.session_id=$1 ORDER BY m.created_at DESC,m.id DESC LIMIT 50
    ) latest ORDER BY created_at ASC,id ASC`,[sessionId,actorId]);
    return result.rows.map(asDto);
  } finally {db.release();}
}

export async function sendMessage(actorId:string,sessionId:string,text:string) {
  const db=await pool.connect();
  try {
    await db.query("BEGIN");
    const hostId=await canAccess(db,actorId,sessionId,true);
    const created=await db.query<MessageRow>(`INSERT INTO session_messages(session_id,author_user_id,message_text)
      VALUES($1,$2,$3)
      RETURNING id,session_id,author_user_id,$4::text AS author_name,message_text,created_at`,
      [sessionId,actorId,text,"You"]);
    const recipients=await db.query<{id:string}>(`SELECT candidate.id FROM (
        SELECT $2::uuid AS id UNION SELECT applicant_user_id AS id FROM join_requests
        WHERE session_id=$1 AND status='accepted'
      ) candidate
      WHERE candidate.id<>$3::uuid AND NOT EXISTS(SELECT 1 FROM user_blocks b
        WHERE (b.blocker_user_id=$3 AND b.blocked_user_id=candidate.id)
           OR (b.blocker_user_id=candidate.id AND b.blocked_user_id=$3))`,
      [sessionId,hostId,actorId]);
    for(const recipient of recipients.rows) {
      const notice=await db.query<{id:string}>(`INSERT INTO notifications
        (recipient_user_id,kind,title,body,app_route)
        VALUES($1,'new_message','New session message','You have a new message in Tokea.',$2)
        RETURNING id`,[recipient.id,`/chats/${sessionId}`]);
      await db.query(`INSERT INTO push_deliveries(notification_id,device_id)
        SELECT $1,id FROM push_devices WHERE user_id=$2 AND enabled=true
        ON CONFLICT(notification_id,device_id) DO NOTHING`,[notice.rows[0]!.id,recipient.id]);
    }
    await db.query("COMMIT");
    return asDto(created.rows[0]!);
  } catch(error) {await db.query("ROLLBACK");throw error;} finally {db.release();}
}

export async function canShareMeetupLocation(actorId:string,sessionId:string){
  const r=await pool.query<{allowed:boolean}>(`SELECT EXISTS(
    SELECT 1 FROM sessions s JOIN session_meetup_places p ON p.session_id=s.id
    WHERE s.id=$1 AND s.host_user_id=$2 AND s.status='open' AND s.ends_at>NOW()
      AND p.shared_message_id IS NULL
      AND EXISTS(SELECT 1 FROM join_requests r JOIN users a ON a.id=r.applicant_user_id
        WHERE r.session_id=s.id AND r.status='accepted' AND a.is_active AND a.age_verified_at IS NOT NULL
        AND NOT EXISTS(SELECT 1 FROM user_blocks b WHERE
          (b.blocker_user_id=$2 AND b.blocked_user_id=r.applicant_user_id) OR
          (b.blocker_user_id=r.applicant_user_id AND b.blocked_user_id=$2)))) AS allowed`,[sessionId,actorId]);
  return r.rows[0]?.allowed===true;
}
export async function shareMeetupLocation(actorId:string,sessionId:string){
  const db=await pool.connect();
  try{
    await db.query("BEGIN");
    const host=await canAccess(db,actorId,sessionId,true);
    if(host!==actorId)throw new ApiError(403,"Only the host can send the meeting location.");
    const place=(await db.query<{shared_message_id:string|null}>("SELECT shared_message_id FROM session_meetup_places WHERE session_id=$1 FOR UPDATE",[sessionId])).rows[0];
    if(!place)throw new ApiError(409,"No meeting place is saved.");
    if(place.shared_message_id){await db.query("COMMIT");return {sent:true};}
    const guests=await db.query<{id:string}>(`SELECT a.id FROM join_requests r JOIN users a ON a.id=r.applicant_user_id
      WHERE r.session_id=$1 AND r.status='accepted' AND a.is_active AND a.age_verified_at IS NOT NULL
      AND NOT EXISTS(SELECT 1 FROM user_blocks b WHERE (b.blocker_user_id=$2 AND b.blocked_user_id=a.id) OR (b.blocker_user_id=a.id AND b.blocked_user_id=$2))`,[sessionId,actorId]);
    if(!guests.rowCount)throw new ApiError(409,"Accept a guest before sharing the meeting location.");
    const created=await db.query<{id:string}>(`INSERT INTO session_messages(session_id,author_user_id,message_text)
      VALUES($1,$2,'Meeting location shared') RETURNING id`,[sessionId,actorId]);
    await db.query("UPDATE session_meetup_places SET shared_message_id=$2 WHERE session_id=$1",[sessionId,created.rows[0]!.id]);
    for(const guest of guests.rows)await enqueueNotice(db,guest.id,"new_message","New meetup message","Your host has shared a meeting location in Tokea.",`/chats/${sessionId}`);
    await db.query("COMMIT");return {sent:true};
  }catch(error){await db.query("ROLLBACK");throw error;}finally{db.release();}
}
