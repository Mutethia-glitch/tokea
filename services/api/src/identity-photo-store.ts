import { lstat,realpath,mkdir,open,unlink,readdir } from "node:fs/promises";
import { constants } from "node:fs";
import { resolve,relative,isAbsolute,join,sep } from "node:path";
import { fileURLToPath } from "node:url";
import { MAX_ENCRYPTED_BYTES } from "./identity-photo-crypto.js";
const repo=resolve(fileURLToPath(new URL("../../../",import.meta.url)));
const api=resolve(fileURLToPath(new URL("../",import.meta.url)));
const dedicated=join(api,".private-verification");
const normal=(p:string)=>process.platform==="win32"?resolve(p).toLowerCase():resolve(p);
const within=(a:string,b:string)=>{
  const r=relative(normal(a),normal(b));
  return r===""||(!isAbsolute(r)&&r!==".."&&!r.startsWith(".."+sep));
};
const overlap=(a:string,b:string)=>within(a,b)||within(b,a);
export const identityFileId=/^[a-f\d]{8}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{12}$/i;
export function identityDirectory(raw=process.env.VERIFICATION_PHOTO_DIR):string{
  // Empty config historically resolved to cwd. Never use a general working folder.
  const dir=raw?.trim()?resolve(raw):dedicated;
  const profile=resolve(process.env.PROFILE_PHOTO_DIR?.trim()||join(api,".profile-photos"));
  if(overlap(dir,profile)||overlap(dir,join(api,".local-secrets"))||
     (overlap(dir,repo)&&normal(dir)!==normal(dedicated))||
     dir.split(/[\\/]/).some(p=>/^(onedrive(?:\s*-.*)?|dropbox|google drive|icloud drive)$/i.test(p)))
    throw Error("Unsafe private identity storage location.");
  return dir;
}
export async function validateIdentityDirectory(dir:string,create=false):Promise<boolean>{
  // A historical explicitly empty setting used the API working directory.
  // Do not silently abandon any old UUID-named encrypted files there.
  if(process.env.VERIFICATION_PHOTO_DIR!==undefined&&!process.env.VERIFICATION_PHOTO_DIR.trim()&&normal(dir)===normal(dedicated)){
    for(const old of new Set([api,process.cwd()])){
      const entries=await readdir(old);
      if(entries.some(name=>name.endsWith(".enc")&&identityFileId.test(name.slice(0,-4))))
        throw Error("Legacy identity storage requires operator review before using the dedicated folder.");
    }
  }
  // Check the nearest existing ancestor before creating anything through a link.
  let ancestor=dir;
  while(true){
    try{
      const info=await lstat(ancestor);
      if(info.isSymbolicLink()||!info.isDirectory()||normal(await realpath(ancestor))!==normal(ancestor))
        throw Error("Unsafe linked identity storage directory.");
      break;
    }catch(e){
      if((e as NodeJS.ErrnoException).code!=="ENOENT")throw e;
      const parent=resolve(ancestor,"..");
      if(parent===ancestor)throw e;
      ancestor=parent;
    }
  }
  if(create)await mkdir(dir,{recursive:true,mode:0o700});
  let info;
  try{info=await lstat(dir);}catch(e){
    if((e as NodeJS.ErrnoException).code==="ENOENT")return false;
    throw e;
  }
  if(info.isSymbolicLink()||!info.isDirectory()||normal(await realpath(dir))!==normal(dir))
    throw Error("Unsafe linked identity storage directory.");
  if(process.platform!=="win32"&&((info.mode&0o077)!==0||
     (typeof process.getuid==="function"&&info.uid!==process.getuid())))
    throw Error("Identity storage must be owned by the service user and private (0700).");
  return true;
}
function photoPath(dir:string,id:string){
  if(!identityFileId.test(id))throw Error("Invalid identity image reference.");
  return join(dir,id+".enc");
}
export async function inspectIdentityFile(dir:string,id:string){
  const path=photoPath(dir,id);
  const info=await lstat(path);
  if(!info.isFile()||info.isSymbolicLink()||info.nlink!==1||
     (process.platform!=="win32"&&((info.mode&0o077)!==0||
     (typeof process.getuid==="function"&&info.uid!==process.getuid()))))
    throw Error("Unsafe private identity file.");
  return {path,info};
}
export async function readIdentityFile(dir:string,id:string):Promise<Buffer>{
  if(!await validateIdentityDirectory(dir))throw Error("Private identity storage unavailable.");
  const {path,info}=await inspectIdentityFile(dir,id);
  if(info.size>MAX_ENCRYPTED_BYTES)throw Error("Encrypted identity photo exceeds storage limit.");
  const handle=await open(path,constants.O_RDONLY|(process.platform==="win32"?0:constants.O_NOFOLLOW));
  try{
    const opened=await handle.stat();
    if(!opened.isFile()||opened.nlink!==1||opened.dev!==info.dev||opened.ino!==info.ino)
      throw Error("Private identity file changed during read.");
    const bytes=Buffer.alloc(MAX_ENCRYPTED_BYTES+1);
    let count=0;
    while(count<bytes.length){
      const result=await handle.read(bytes,count,bytes.length-count,null);
      if(result.bytesRead===0)break;
      count+=result.bytesRead;
    }
    if(count>MAX_ENCRYPTED_BYTES)throw Error("Encrypted identity photo exceeds storage limit.");
    return bytes.subarray(0,count);
  }finally{await handle.close();}
}
export async function writeIdentityFile(dir:string,id:string,data:Buffer){
  if(!await validateIdentityDirectory(dir,true))throw Error("Private identity storage unavailable.");
  const handle=await open(photoPath(dir,id),constants.O_WRONLY|constants.O_CREAT|constants.O_EXCL,0o600);
  try{await handle.writeFile(data);}finally{await handle.close();}
}
export async function deleteIdentityFile(dir:string,id:string){
  if(!await validateIdentityDirectory(dir))throw Error("Private identity storage unavailable.");
  // Refuse links rather than deleting external content or silently claiming erasure.
  try{const {path}=await inspectIdentityFile(dir,id);await unlink(path);}
  catch(e){if((e as NodeJS.ErrnoException).code!=="ENOENT")throw e;}
}
export async function listIdentityEntries(dir:string){
  if(!await validateIdentityDirectory(dir))return [];
  return readdir(dir,{withFileTypes:true});
}
