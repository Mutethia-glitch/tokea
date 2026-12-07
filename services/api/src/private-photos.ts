import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { ApiError } from "./auth.js";
import { decodeIdentityKey,sealIdentityPhoto,openIdentityPhoto } from "./identity-photo-crypto.js";
import { identityDirectory,identityFileId,validateIdentityDirectory,inspectIdentityFile,
  readIdentityFile,writeIdentityFile,deleteIdentityFile,listIdentityEntries } from "./identity-photo-store.js";

function existingKey(){
  try{return decodeIdentityKey(process.env.VERIFICATION_ENCRYPTION_KEY_BASE64);}
  catch{throw new ApiError(503,"Document encryption has not been configured.");}
}
function uploadKey(){
  if(process.env.VERIFICATION_UPLOADS_ENABLED!=="true")
    throw new ApiError(503,"Age document uploads are not yet enabled.");
  const key=existingKey();
  if(process.env.PROFILE_PHOTO_KEY_BASE64===key.toString("base64"))
    throw new ApiError(503,"Identity and profile photo keys must be separate.");
  return key;
}
export async function prepareStore(){
  uploadKey();
  await validateIdentityDirectory(identityDirectory(),true);
}
export async function savePhoto(bytes:Buffer,kind:"id"|"selfie") {
  const key=uploadKey();
  if(bytes.length<1024||bytes.length>5*1024*1024)
    throw new ApiError(400,"Choose a clear image between 1 KB and 5 MB.");
  let processed:Buffer;
  try {
    const probe=sharp(bytes,{failOn:"error",limitInputPixels:30_000_000});
    const meta=await probe.metadata();
    if(!["jpeg","png","webp"].includes(meta.format??"")||(meta.pages??1)>1)
      throw Error("Unsupported image");
    if((meta.width??0)<(kind==="id"?800:600)||(meta.height??0)<(kind==="id"?450:600))
      throw new ApiError(400,kind==="id"?"Use a sharper, larger picture of your ID.":"Use a clear, high-resolution selfie.");
    // Strip EXIF, GPS, ICC and other embedded metadata. No biometric template is computed.
    processed=await probe.rotate().resize({width:2500,height:2500,fit:"inside",withoutEnlargement:true})
      .jpeg({quality:88}).toBuffer();
  } catch(e) {
    if(e instanceof ApiError)throw e;
    throw new ApiError(400,"Image could not be read. Use a clear JPG, PNG or WebP.");
  }
  const id=randomUUID();
  await writeIdentityFile(identityDirectory(),id,sealIdentityPhoto(key,id,processed));
  return id;
}
export async function readPhoto(id:string){
  if(!identityFileId.test(id))throw new ApiError(400,"Invalid image reference.");
  const key=existingKey();
  return openIdentityPhoto(key,id,await readIdentityFile(identityDirectory(),id));
}
export async function removePhoto(id:string|null|undefined){
  if(!id)return;
  await deleteIdentityFile(identityDirectory(),id);
}
export async function requireExistingPhotoStore(){
  if(!await validateIdentityDirectory(identityDirectory()))
    throw Error("Private ID photo directory unavailable; queued deletions retained.");
}
export async function sweepUnreferencedPhotos(activeKeys:Set<string>,graceMs=10*60*1000,strict=false){
  const dir=identityDirectory();
  const entries=await listIdentityEntries(dir);
  let removed=0;
  for(const item of entries){
    if(!item.name.endsWith(".enc"))continue;
    const id=item.name.slice(0,-4);
    if(!identityFileId.test(id))continue;
    try{
      const {info}=await inspectIdentityFile(dir,id);
      if(activeKeys.has(id)||Date.now()-info.mtimeMs<graceMs)continue;
      await deleteIdentityFile(dir,id);
      removed++;
    }catch(error){
      if((error as NodeJS.ErrnoException).code==="ENOENT")continue;
      if(strict)throw Error("An unsafe or unreferenced private photo requires attention.");
      console.error("Identity storage entry requires attention.");
    }
  }
  return removed;
}
