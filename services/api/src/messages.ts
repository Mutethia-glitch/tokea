import { z } from "zod";
import type { PoolClient } from "pg";
import { pool } from "./db.js";
import { ApiError } from "./auth.js";
import { uuidPattern } from "./sessions.js";
import { enqueueNotice } from "./notice.js";

export const messageSchema=z.object({text:z.string().trim().min(1).max(500)}).strict();
export const shareLocationSchema=z.object({venueName:z.string().trim().min(2).max(120).optional(),latitude:z.number().min(-5).max(5.5).optional(),longitude:z.number().min(33.5).max(42.5).optional()}).strict().refine(v=>(v.latitude===undefined)===(v.longitude===undefined)&&(v.latitude===undefined||v.venueName!==undefined),{message:"Choose a complete meeting pin."});
type MessageRow={id:string;session_id:string;author_user_id:string;author_name:string;author_has_photo?:boolean;author_photo_version?:Date|null;message_text:string;created_at:Date;venue_name?:string|null;venue_area?:string|null;latitude?:number|null;longitude?:number|null};

async function canAccess(db:PoolClient,actorId:string,sessionId:string,write:boolean) {
  if(!uuidPattern.test(sessionId))throw new ApiError(400,"Invalid session ID.");
  const account=await db.query("SELECT 1 FROM users WHERE id=$1 AND is_active AND age_verified_at IS NOT NULL",[actorId]);
  if(!account.rowCount)throw new ApiError(403,"Age verification required before chatting.");
  const info=await db.query<{host_user_id:string;status:string;ends_at:Date}>(
    `SELECT host_user_id,status,ends_at FROM sessions WHERE id=$1${write?" FOR UPDATE":""}`,[sessionId]);
  const session=info.rows[0];
  if(!session)throw new ApiError(404,"Session not found.");
  if(write&&(session.status!=="open"||session.ends_at.getTime()<=Date.now()))
    throw new ApiError(409,"Chat is closed for this session.");
  if(session.host_user_id!==actorId&&!(await db.query("SELECT 1 FROM users WHERE id=$1 AND is_active AND age_verified_at IS NOT NULL",[session.host_user_id])).rowCount)
    throw new ApiError(403,"This chat is unavailable.");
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
  authorName:m.author_name,authorHasPhoto:m.author_has_photo??false,authorPhotoVersion:m.author_photo_version??null,text:m.message_text,createdAt:m.created_at,
  ...(m.venue_name!=null?{location:m.latitude!=null&&m.longitude!=null?{name:m.venue_name,latitude:m.latitude,longitude:m.longitude}:{name:m.venue_name,areaLabel:m.venue_area??""}}:{})});

export async function getMessages(actorId:string,sessionId:string,before?:string) {
  if(before&&!uuidPattern.test(before))throw new ApiError(400,"Invalid message cursor.");
  const db=await pool.connect();
  try {
    await canAccess(db,actorId,sessionId,false);
    const result=await db.query<MessageRow>(`SELECT * FROM (
      SELECT m.id,m.session_id,m.author_user_id,u.display_name AS author_name,(u.avatar_file_key IS NOT NULL AND u.is_active) AS author_has_photo,u.avatar_updated_at AS author_photo_version,
        m.message_text,m.created_at,p.venue_name,p.latitude,p.longitude,s.neighbourhood AS venue_area
      FROM session_messages m JOIN users u ON u.id=m.author_user_id
      JOIN sessions s ON s.id=m.session_id
      LEFT JOIN session_meetup_places p ON p.shared_message_id=m.id AND p.session_id=s.id
        AND s.status='open' AND s.ends_at>NOW()
        AND (s.host_user_id=$2 OR EXISTS(SELECT 1 FROM join_requests r JOIN users a ON a.id=r.applicant_user_id
          WHERE r.session_id=s.id AND r.applicant_user_id=$2 AND r.status='accepted' AND a.is_active AND a.age_verified_at IS NOT NULL))
        AND NOT EXISTS(SELECT 1 FROM user_blocks b WHERE
          (b.blocker_user_id=$2 AND b.blocked_user_id=s.host_user_id) OR (b.blocker_user_id=s.host_user_id AND b.blocked_user_id=$2))
      WHERE m.session_id=$1 AND EXISTS(SELECT 1 FROM users actor WHERE actor.id=$2 AND actor.is_active AND actor.age_verified_at IS NOT NULL)
        AND (s.host_user_id=$2 OR EXISTS(SELECT 1 FROM join_requests r WHERE r.session_id=s.id AND r.applicant_user_id=$2 AND r.status='accepted'))
        AND NOT EXISTS(SELECT 1 FROM user_blocks b WHERE (b.blocker_user_id=$2 AND b.blocked_user_id=s.host_user_id) OR (b.blocker_user_id=s.host_user_id AND b.blocked_user_id=$2))
        AND ($3::uuid IS NULL OR (m.created_at,m.id)<(
        SELECT cursor.created_at,cursor.id FROM session_messages cursor WHERE cursor.id=$3 AND cursor.session_id=$1))
      ORDER BY m.created_at DESC,m.id DESC LIMIT 50
    ) latest ORDER BY created_at ASC,id ASC`,[sessionId,actorId,before??null]);
    return result.rows.map(asDto);
  } finally {db.release();}
}

export async function sendMessage(actorId:string,sessionId:string,text:string) {
  const db=await pool.connect();
  try {
    await db.query("BEGIN");
    const hostId=await canAccess(db,actorId,sessionId,true);
    const author=(await db.query<{display_name:string;avatar_file_key:string|null;avatar_updated_at:Date|null}>("SELECT display_name,avatar_file_key,avatar_updated_at FROM users WHERE id=$1",[actorId])).rows[0];
    const created=await db.query<MessageRow>(`INSERT INTO session_messages(session_id,author_user_id,message_text)
      VALUES($1,$2,$3)
      RETURNING id,session_id,author_user_id,$4::text AS author_name,message_text,created_at`,
      [sessionId,actorId,text,author?.display_name??"You"]);
    const recipients=await db.query<{id:string}>(`SELECT candidate.id FROM (
        SELECT $2::uuid AS id UNION SELECT applicant_user_id AS id FROM join_requests
        WHERE session_id=$1 AND status='accepted'
      ) candidate
      JOIN users u ON u.id=candidate.id AND u.is_active AND u.age_verified_at IS NOT NULL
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
    return asDto({...created.rows[0]!,author_has_photo:!!author?.avatar_file_key,author_photo_version:author?.avatar_updated_at??null});
  } catch(error) {await db.query("ROLLBACK");throw error;} finally {db.release();}
}

// Chat capability is separate from message pagination, so a shared place never
// disappears when more than fifty messages follow it. Only authorized chat
// members receive a shared place; unsent venue details never leave the server.
export async function getChatLocationState(actorId:string,sessionId:string){
  const db=await pool.connect();
  try{
    const host=await canAccess(db,actorId,sessionId,false);
    const result=await db.query<{active:boolean;title:string;venue_name:string|null;latitude:number|null;longitude:number|null;neighbourhood:string;shared_message_id:string|null;has_guests:boolean}>(`SELECT
      (s.status='open' AND s.ends_at>NOW()) AS active,s.title,p.venue_name,p.latitude,p.longitude,s.neighbourhood,p.shared_message_id,
      EXISTS(SELECT 1 FROM join_requests r JOIN users a ON a.id=r.applicant_user_id
        WHERE r.session_id=s.id AND r.status='accepted' AND a.is_active AND a.age_verified_at IS NOT NULL
        AND NOT EXISTS(SELECT 1 FROM user_blocks b WHERE
          (b.blocker_user_id=s.host_user_id AND b.blocked_user_id=r.applicant_user_id) OR
          (b.blocker_user_id=r.applicant_user_id AND b.blocked_user_id=s.host_user_id))) AS has_guests
      FROM sessions s LEFT JOIN session_meetup_places p ON p.session_id=s.id
      WHERE s.id=$1 AND EXISTS(SELECT 1 FROM users a WHERE a.id=$2 AND a.is_active AND a.age_verified_at IS NOT NULL)
      AND (s.host_user_id=$2 OR EXISTS(SELECT 1 FROM join_requests r WHERE r.session_id=s.id AND r.applicant_user_id=$2 AND r.status='accepted'))
      AND NOT EXISTS(SELECT 1 FROM user_blocks b WHERE (b.blocker_user_id=$2 AND b.blocked_user_id=s.host_user_id) OR (b.blocker_user_id=s.host_user_id AND b.blocked_user_id=$2))`,[sessionId,actorId]);
    const row=result.rows[0];
    if(!row)throw new ApiError(403,"This chat is unavailable.");
    const isHost=host===actorId;
    const sharedLocation=row.active&&row.shared_message_id&&row.venue_name?{
      name:row.venue_name,areaLabel:row.neighbourhood,
      ...(row.latitude!==null&&row.longitude!==null?{latitude:row.latitude,longitude:row.longitude}:{})
    }:null;
    const locationStatus=!isHost?"guest":!row.active?"closed":sharedLocation?"shared":row.venue_name?"ready":"missing";
    return {title:row.title,isHost,locationStatus,chatOpen:row.active,hasGuests:row.has_guests,sharedLocation,sharedMessageId:sharedLocation?row.shared_message_id:null,canShareLocation:isHost&&row.active};
  }finally{db.release();}
}

export async function canShareMeetupLocation(actorId:string,sessionId:string){
  return (await getChatLocationState(actorId,sessionId)).canShareLocation;
}

export async function shareMeetupLocation(actorId:string,sessionId:string,venueName?:string,latitude?:number,longitude?:number){
  const input=shareLocationSchema.parse({venueName,latitude,longitude});
  const db=await pool.connect();
  try{
    await db.query("BEGIN");
    const host=await canAccess(db,actorId,sessionId,true);
    if(host!==actorId)throw new ApiError(403,"Only the host can send the meeting location.");
    const place=(await db.query<{shared_message_id:string|null;venue_name:string;latitude:number|null;longitude:number|null}>("SELECT shared_message_id,venue_name,latitude,longitude FROM session_meetup_places WHERE session_id=$1 FOR UPDATE",[sessionId])).rows[0];
    if(place?.shared_message_id&&(!input.venueName||(place.venue_name===input.venueName&&place.latitude===(input.latitude??null)&&place.longitude===(input.longitude??null)))){await db.query("COMMIT");return {sent:true};}
    const guests=await db.query<{id:string}>(`SELECT a.id FROM join_requests r JOIN users a ON a.id=r.applicant_user_id
      WHERE r.session_id=$1 AND r.status='accepted' AND a.is_active AND a.age_verified_at IS NOT NULL
      AND NOT EXISTS(SELECT 1 FROM user_blocks b WHERE (b.blocker_user_id=$2 AND b.blocked_user_id=a.id) OR (b.blocker_user_id=a.id AND b.blocked_user_id=$2))`,[sessionId,actorId]);
    // Hosts may prepare a location in their private chat before guests join.
    // Pending requests never receive the location or notification.
    if(!place&&!input.venueName)throw new ApiError(409,"Enter the public meeting place first.");
    if(input.venueName){
      await db.query(`INSERT INTO session_meetup_places(session_id,venue_name,latitude,longitude) VALUES($1,$2,$3,$4)
        ON CONFLICT(session_id) DO UPDATE SET venue_name=EXCLUDED.venue_name,latitude=EXCLUDED.latitude,longitude=EXCLUDED.longitude`,[sessionId,input.venueName,input.latitude??null,input.longitude??null]);
    }
    const created=await db.query<{id:string}>(`INSERT INTO session_messages(session_id,author_user_id,message_text)
      VALUES($1,$2,'Meeting location shared') RETURNING id`,[sessionId,actorId]);
    await db.query("UPDATE session_meetup_places SET shared_message_id=$2 WHERE session_id=$1",[sessionId,created.rows[0]!.id]);
    for(const guest of guests.rows)await enqueueNotice(db,guest.id,"new_message","New meetup message","Your host has shared a meeting location in Tokea.",`/chats/${sessionId}`);
    await db.query("COMMIT");return {sent:true};
  }catch(error){await db.query("ROLLBACK");throw error;}finally{db.release();}
}

export async function listConversations(actorId:string){
  const result=await pool.query<{id:string;title:string;category:string;neighbourhood:string;is_host:boolean;chat_open:boolean;last_activity:Date;last_text:string|null}>(`SELECT s.id,s.title,s.category,s.neighbourhood,
    s.host_user_id=$1 AS is_host,(s.status='open' AND s.ends_at>NOW()) AS chat_open,
    COALESCE(last.created_at,s.created_at) AS last_activity,last.message_text AS last_text
    FROM sessions s JOIN users h ON h.id=s.host_user_id
    LEFT JOIN LATERAL (SELECT m.created_at,m.message_text FROM session_messages m WHERE m.session_id=s.id
      ORDER BY m.created_at DESC,m.id DESC LIMIT 1) last ON true
    WHERE EXISTS(SELECT 1 FROM users a WHERE a.id=$1 AND a.is_active AND a.age_verified_at IS NOT NULL)
      AND h.is_active AND h.age_verified_at IS NOT NULL
      AND (s.host_user_id=$1 OR EXISTS(SELECT 1 FROM join_requests r WHERE r.session_id=s.id AND r.applicant_user_id=$1 AND r.status='accepted'))
      AND ((s.status='open' AND s.ends_at>NOW()) OR last.created_at IS NOT NULL)
      AND NOT EXISTS(SELECT 1 FROM user_blocks b WHERE (b.blocker_user_id=$1 AND b.blocked_user_id=s.host_user_id) OR (b.blocker_user_id=s.host_user_id AND b.blocked_user_id=$1))
    ORDER BY chat_open DESC,last_activity DESC,s.id LIMIT 100`,[actorId]);
  return result.rows.map(r=>({sessionId:r.id,title:r.title,category:r.category,neighbourhood:r.neighbourhood,
    isHost:r.is_host,chatOpen:r.chat_open,lastActivity:r.last_activity,lastMessage:r.last_text}));
}
