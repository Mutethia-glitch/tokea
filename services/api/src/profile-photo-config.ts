import { randomBytes } from "node:crypto";
import { mkdir,readFile,writeFile,readdir } from "node:fs/promises";
import { dirname,resolve } from "node:path";

export function validProfileKey(key:string){return /^[A-Za-z0-9+/]{43}=$/.test(key)&&Buffer.from(key,"base64").length===32;}
export function permitsLocalAvatarSetup(env:NodeJS.ProcessEnv){
  if(env.NODE_ENV==="production"||env.PROFILE_PHOTOS_AUTO_LOCAL==="false"||env.PROFILE_PHOTO_DIR&&resolve(env.PROFILE_PHOTO_DIR)!==resolve(".profile-photos"))return false;
  try{
    const db=new URL(env.DATABASE_URL??"");
    return ["localhost","127.0.0.1","[::1]"].includes(db.hostname)&&["postgres:","postgresql:"].includes(db.protocol);
  }catch{return false;}
}
/** Never replace a key when encrypted photographs already exist. No keys are logged. */
export async function localAvatarKey(keyPath:string,photoDir:string,hasReferences:()=>Promise<boolean>){
  const read=async()=>{
    try{const key=(await readFile(keyPath,"utf8")).trim();if(!validProfileKey(key))throw Error("Invalid existing profile key");return key;}
    catch(e){if((e as NodeJS.ErrnoException).code==="ENOENT")return null;throw e;}
  };
  const existing=await read();if(existing)return existing;
  const files=await readdir(photoDir).catch(e=>{if((e as NodeJS.ErrnoException).code==="ENOENT")return [];throw e;});
  if(files.some(f=>f.endsWith(".enc"))||await hasReferences())throw Error("Existing profile images require their original encryption key.");
  await mkdir(dirname(keyPath),{recursive:true,mode:0o700});
  const key=randomBytes(32).toString("base64");
  try{await writeFile(keyPath,key+"\n",{flag:"wx",mode:0o600});return key;}
  catch(e){if((e as NodeJS.ErrnoException).code!=="EEXIST")throw e;const winner=await read();if(!winner)throw Error("Profile key initialization incomplete.");return winner;}
}
