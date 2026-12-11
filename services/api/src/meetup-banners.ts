import sharp from "sharp";
import { z } from "zod";
import { randomUUID } from "node:crypto";
import { pool } from "./db.js";
import { ApiError } from "./auth.js";

export const MAX_BANNER_BYTES=2*1024*1024;
export const MAX_BANNER_BASE64=4*Math.ceil(MAX_BANNER_BYTES/3);
export const BANNER_JSON_LIMIT=MAX_BANNER_BASE64+16_384;
export const bannerInput=z.string().min(4).max(MAX_BANNER_BASE64);
export const updateBannerSchema=z.object({bannerBase64:bannerInput.nullable()}).strict();
let processing=0;

/** Decode only bounded, genuine still images. Re-encode without source metadata. */
export async function prepareBanner(encoded:string):Promise<Buffer>{
  if(encoded.length>MAX_BANNER_BASE64||! /^[A-Za-z0-9+/]+={0,2}$/.test(encoded))throw new ApiError(400,"Choose a JPG, PNG or WebP image under 2 MB.");
  const input=Buffer.from(encoded,"base64");
  if(input.length<100||input.length>MAX_BANNER_BYTES||input.toString("base64")!==encoded)throw new ApiError(400,"Choose a valid image under 2 MB.");
  if(processing>=2)throw new ApiError(429,"Image processing is busy. Try again shortly.");
  processing++;
  try{
    const probe=sharp(input,{failOn:"error",limitInputPixels:16_000_000});
    const meta=await probe.metadata();
    if(!["jpeg","png","webp"].includes(meta.format??"")||(meta.pages??1)!==1)throw Error("Unsupported image");
    for(const quality of [76,62,46,30]){
      const jpeg=await sharp(input,{failOn:"error",limitInputPixels:16_000_000}).rotate().resize(720,360,{fit:"cover",position:"centre"}).flatten({background:"#FFFFFF"}).jpeg({quality}).toBuffer();
      if(jpeg.length>=100&&jpeg.length<=184320)return jpeg;
    }
    throw Error("Image too large");
  }catch{throw new ApiError(400,"Choose a clear JPG, PNG or WebP photo under 2 MB.");}
  finally{processing--;}
}

/** Same visibility rules as an open meetup; do not return bytes to blocked users. */
export async function readMeetupBanner(actorId:string,id:string,version:string){
  const r=await pool.query<{jpeg:Buffer}>(`SELECT b.jpeg FROM session_banners b
    JOIN sessions s ON s.id=b.session_id JOIN users u ON u.id=s.host_user_id
    WHERE s.id=$1 AND b.version=$3 AND s.status='open' AND s.ends_at>NOW() AND u.is_active=true
    AND NOT EXISTS(SELECT 1 FROM user_blocks x WHERE
      (x.blocker_user_id=$2 AND x.blocked_user_id=s.host_user_id) OR
      (x.blocker_user_id=s.host_user_id AND x.blocked_user_id=$2))`,[id,actorId,version]);
  if(!r.rows[0])throw new ApiError(404,"Meetup banner unavailable.");
  return r.rows[0].jpeg;
}

/** Lock the meetup while replacing/removing; never resurrect an ended meetup. */
export async function changeMeetupBanner(actorId:string,id:string,encoded:string|null){
  const check=await pool.query("SELECT 1 FROM sessions WHERE id=$1 AND host_user_id=$2 AND status='open' AND ends_at>NOW()",[id,actorId]);
  if(!check.rowCount)throw new ApiError(403,"Only the host of an active meetup can change its banner.");
  const jpeg=encoded===null?null:await prepareBanner(encoded);
  const db=await pool.connect();
  try{
    await db.query("BEGIN");
    const live=await db.query("SELECT 1 FROM sessions WHERE id=$1 AND host_user_id=$2 AND status='open' AND ends_at>NOW() FOR UPDATE",[id,actorId]);
    if(!live.rowCount)throw new ApiError(403,"Only the host of an active meetup can change its banner.");
    let version:string|null=null;
    if(jpeg){
      version=randomUUID();
      await db.query(`INSERT INTO session_banners(session_id,version,jpeg) VALUES($1,$2,$3)
        ON CONFLICT(session_id) DO UPDATE SET version=EXCLUDED.version,jpeg=EXCLUDED.jpeg,updated_at=NOW()`,[id,version,jpeg]);
    }else await db.query("DELETE FROM session_banners WHERE session_id=$1",[id]);
    await db.query("COMMIT");return {bannerVersion:version};
  }catch(e){await db.query("ROLLBACK");throw e;}finally{db.release();}
}
