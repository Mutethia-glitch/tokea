import { z } from "zod";
import { pool } from "./db.js";
import { ApiError } from "./auth.js";
import { DRINK_CATEGORIES } from "./catalogue.js";
import { enqueueNotice } from "./notice.js";
import { bannerInput, prepareBanner } from "./meetup-banners.js";

export const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export function kenyaDay(ms:number){return new Date(ms+3*3_600_000).toISOString().slice(0,10);}
export function validMeetupTime(startsAt:string,endsAt:string,now=Date.now()){
  const start=Date.parse(startsAt),end=Date.parse(endsAt);
  return Number.isFinite(start)&&Number.isFinite(end)&&kenyaDay(start)===kenyaDay(now)
    &&start>=now-5*60_000&&end>=start+15*60_000&&end<=start+8*3_600_000&&end>now;
}
const placeName=z.string().trim().min(2).max(80)
  .regex(/^[\p{L}\p{M}\p{N} .,'’&()/-]+$/u,"Choose a public place name.")
  .refine(v=>/\p{L}/u.test(v),"Enter a public place name.");
const pointSchema=z.object({latitude:z.number().min(-90).max(90),longitude:z.number().min(-180).max(180)}).strict();
const kenyaPoint=pointSchema.refine(p=>p.latitude>=-5&&p.latitude<=5.5&&p.longitude>=33.5&&p.longitude<=42.5,"Choose a meetup area in Kenya.");
type AreaPoint=z.infer<typeof pointSchema>;
const cell=(value:number)=>Math.round(value*500);
export function distanceLabel(km:number|null):string|null{
  if(km===null||!Number.isFinite(km))return null;
  if(km<0.3)return "<0.3km away";
  if(km<1)return "<1km away";
  if(km<3)return "<3km away";
  if(km<5)return "<5km away";
  if(km<10)return "<10km away";
  return "10km+ away";
}
export const createSessionSchema = z.object({
  title: z.string().trim().min(4).max(140),
  category: z.enum(DRINK_CATEGORIES),
  neighbourhood: placeName,
  area: kenyaPoint.optional(),
  bio: z.string().trim().max(240).optional(),
  bannerBase64: bannerInput.optional(),
  venue: z.object({name:z.string().trim().min(2).max(120),latitude:z.number().min(-5).max(5.5).optional(),longitude:z.number().min(33.5).max(42.5).optional()}).strict().refine(v=>(v.latitude===undefined)===(v.longitude===undefined),{message:"A venue pin requires both coordinates."}).optional(),
  guestCapacity: z.number().int().min(1).max(15),
  startsAt: z.iso.datetime({ offset: true }),
  endsAt: z.iso.datetime({ offset: true }),
}).strict().refine(s=>validMeetupTime(s.startsAt,s.endsAt),{message:"Choose a meeting time today in Kenya (EAT), lasting 15 minutes to 8 hours."});
export const discoverSchema=z.object({
  category:z.enum(DRINK_CATEGORIES).optional(),
  neighbourhood:placeName.optional(),
}).strict();
export const nearbySchema=discoverSchema.extend({viewer:pointSchema}).strict();
type DiscoverFilters=z.infer<typeof discoverSchema>&{viewer?:AreaPoint};


type SessionRow = {
  id:string; host_user_id:string; host_name:string; host_has_photo:boolean; host_photo_updated_at:Date|null; title:string; category:string;
  neighbourhood:string; bio:string; guest_capacity:number; status:"open"|"paused"|"ended";
  starts_at:Date; ends_at:Date; accepted_seats:string; distance_km?:number|null; host_verified:boolean; banner_version:string|null;
};
const select = `SELECT s.id,s.host_user_id,u.display_name AS host_name,s.title,
  s.category,s.neighbourhood,s.bio,s.guest_capacity,s.status,s.starts_at,s.ends_at,
  (SELECT b.version FROM session_banners b WHERE b.session_id=s.id) AS banner_version,
  (u.age_verified_at IS NOT NULL) AS host_verified,
  (u.avatar_file_key IS NOT NULL) AS host_has_photo,u.avatar_updated_at AS host_photo_updated_at,
  COALESCE((SELECT SUM(party_size) FROM join_requests r
    WHERE r.session_id=s.id AND r.status='accepted'),0)::text AS accepted_seats
  FROM sessions s JOIN users u ON u.id=s.host_user_id`;
const dto=(s:SessionRow,actorId:string)=>({
  isHost:s.host_user_id===actorId,
  id:s.id,hostId:s.host_user_id,hostName:s.host_name,
  hostHasPhoto:s.host_has_photo,hostPhotoVersion:s.host_photo_updated_at,title:s.title,
  category:s.category,neighbourhood:s.neighbourhood,bio:s.bio,bannerVersion:s.banner_version,
  guestCapacity:s.guest_capacity,seatsLeft:Math.max(0,s.guest_capacity-Number(s.accepted_seats)),
  status:s.status,startsAt:s.starts_at,endsAt:s.ends_at,hostVerified:s.host_verified,distanceLabel:distanceLabel(s.distance_km??null),
});

export async function discoverSessions(actorId:string,filters:DiscoverFilters) {
  const viewer=filters.viewer;
  const distance=`CASE WHEN $4::double precision IS NULL OR s.area_lat_cell IS NULL THEN NULL
      ELSE 6371*acos(LEAST(1.0,GREATEST(-1.0,
      sin(radians(s.area_lat_cell/500.0))*sin(radians($4::double precision/500.0))+
      cos(radians(s.area_lat_cell/500.0))*cos(radians($4::double precision/500.0))*
      cos(radians((s.area_lon_cell-$5::double precision)/500.0))))) END AS distance_km`;
  const query=select.replace("  FROM sessions",", "+distance+"\n  FROM sessions");
  const found=await pool.query<SessionRow>(`${query}
    WHERE s.status='open' AND s.ends_at>NOW()
      AND s.starts_at < (((NOW() AT TIME ZONE 'Africa/Nairobi')::date+1)::timestamp AT TIME ZONE 'Africa/Nairobi')
      AND ($2::text IS NULL OR s.category=$2)
      AND ($3::text IS NULL OR lower(s.neighbourhood)=lower($3))
      AND NOT EXISTS(SELECT 1 FROM user_blocks b WHERE
        (b.blocker_user_id=$1 AND b.blocked_user_id=s.host_user_id) OR
        (b.blocker_user_id=s.host_user_id AND b.blocked_user_id=$1))
    ORDER BY distance_km ASC NULLS LAST,s.starts_at ASC,s.created_at DESC LIMIT 50`,
    [actorId,filters.category??null,filters.neighbourhood??null,viewer?cell(viewer.latitude):null,viewer?cell(viewer.longitude):null]);
  return found.rows.map(s=>dto(s,actorId));
}

export async function getSession(actorId:string,id:string) {
  if(!uuidPattern.test(id))throw new ApiError(400,"Invalid session ID.");
  const found=await pool.query<SessionRow>(`${select}
    WHERE s.id=$1 AND s.status='open' AND s.ends_at>NOW()
    AND NOT EXISTS(SELECT 1 FROM user_blocks b WHERE
      (b.blocker_user_id=$2 AND b.blocked_user_id=s.host_user_id) OR
      (b.blocker_user_id=s.host_user_id AND b.blocked_user_id=$2))`,[id,actorId]);
  if(!found.rows[0])throw new ApiError(404,"Session not available.");
  return dto(found.rows[0],actorId);
}

export async function createSession(actorId:string,input:z.infer<typeof createSessionSchema>) {
  // A trusted identity provider and verified-adult DB check precede all protected routes.
  const banner=input.bannerBase64?await prepareBanner(input.bannerBase64):null;
  const db=await pool.connect();
  try{
    await db.query("BEGIN");
    // Mapped venues use a coarser public cell, not the precise venue pin.
    const areaCell=(n:number)=>input.venue?Math.round(n*100)*5:cell(n);
    const inserted=await db.query<{id:string}>(`INSERT INTO sessions(
      host_user_id,title,category,neighbourhood,bio,guest_capacity,starts_at,ends_at,area_lat_cell,area_lon_cell)
      VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id`,
      [actorId,input.title,input.category,input.neighbourhood,input.bio??"",input.guestCapacity,input.startsAt,input.endsAt,
        input.area?areaCell(input.area.latitude):null,input.area?areaCell(input.area.longitude):null]);
    const id=inserted.rows[0]!.id;
    if(banner)await db.query("INSERT INTO session_banners(session_id,jpeg) VALUES($1,$2)",[id,banner]);
    if(input.venue)await db.query("INSERT INTO session_meetup_places(session_id,venue_name,latitude,longitude) VALUES($1,$2,$3,$4)",
      [id,input.venue.name,input.venue.latitude??null,input.venue.longitude??null]);
    await db.query("COMMIT");return {id};
  }catch(error){await db.query("ROLLBACK");throw error;}finally{db.release();}
}

export async function purgeEndedMeetupAreas(){
  await pool.query("DELETE FROM session_banners b USING sessions s WHERE b.session_id=s.id AND (s.ends_at<=NOW() OR s.status=\'ended\')");
  await pool.query("UPDATE sessions SET area_lat_cell=NULL,area_lon_cell=NULL WHERE (ends_at<=NOW() OR status='ended') AND area_lat_cell IS NOT NULL");
  await pool.query("DELETE FROM session_meetup_places p USING sessions s WHERE p.session_id=s.id AND (s.ends_at<=NOW() OR s.status='ended')");
}
export async function myMeetups(actorId:string){
  const found=await pool.query<SessionRow>(`${select} WHERE s.host_user_id=$1 AND s.status IN ('open','paused') AND s.ends_at>NOW() ORDER BY s.starts_at LIMIT 50`,[actorId]);
  return found.rows.map(s=>dto(s,actorId));
}
export async function takeDownMeetup(actorId:string,id:string){
  if(!uuidPattern.test(id))throw new ApiError(400,"Invalid session ID.");
  const db=await pool.connect();
  try{
    await db.query("BEGIN");
    const row=(await db.query<{host_user_id:string;status:string}>("SELECT host_user_id,status FROM sessions WHERE id=$1 FOR UPDATE",[id])).rows[0];
    if(!row)throw new ApiError(404,"Session not found.");
    if(row.host_user_id!==actorId)throw new ApiError(403,"Only the host can take down this meetup.");
    if(row.status!=="ended"){
      await db.query("UPDATE sessions SET status='ended',area_lat_cell=NULL,area_lon_cell=NULL WHERE id=$1",[id]);
      await db.query("DELETE FROM session_meetup_places WHERE session_id=$1",[id]);
      await db.query("DELETE FROM session_banners WHERE session_id=$1",[id]);
      const affected=await db.query<{applicant_user_id:string}>("UPDATE join_requests SET status='cancelled',decided_at=NOW() WHERE session_id=$1 AND status IN ('pending','accepted') RETURNING applicant_user_id",[id]);
      for(const member of new Set(affected.rows.map(r=>r.applicant_user_id))){
        await enqueueNotice(db,member,"session_cancelled","Meetup cancelled","The host has taken down a meetup you requested or joined.","/requests");
      }
    }
    await db.query("COMMIT");return {cancelled:true};
  }catch(error){await db.query("ROLLBACK");throw error;}finally{db.release();}
}
