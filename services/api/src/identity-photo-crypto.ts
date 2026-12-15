// Versioned AES-GCM envelope. Legacy iv|tag|ciphertext stays readable until expiry.
import { createCipheriv,createDecipheriv,randomBytes } from "node:crypto";
const MAGIC=Buffer.from("TOKEA-ID-V2!","ascii");
export const MAX_ENCRYPTED_BYTES=25*1024*1024;
export function decodeIdentityKey(value:string|undefined):Buffer{
  if(!value||!(/^[A-Za-z0-9+/]{43}=$/.test(value)))throw Error("Invalid identity encryption key.");
  const key=Buffer.from(value,"base64");
  if(key.length!==32||key.toString("base64")!==value)throw Error("Invalid identity encryption key.");
  return key;
}
function aad(id:string){return Buffer.from("tokea:identity-photo:v2:"+id.toLowerCase(),"utf8");}
export function sealIdentityPhoto(key:Buffer,id:string,plain:Buffer):Buffer{
  const iv=randomBytes(12);
  const cipher=createCipheriv("aes-256-gcm",key,iv,{authTagLength:16});
  cipher.setAAD(aad(id));
  const data=Buffer.concat([cipher.update(plain),cipher.final()]);
  const out=Buffer.concat([MAGIC,iv,cipher.getAuthTag(),data]);
  if(out.length>MAX_ENCRYPTED_BYTES)throw Error("Encrypted identity photo exceeds storage limit.");
  return out;
}

export function openIdentityPhoto(key:Buffer,id:string,raw:Buffer):Buffer{
  try{
    if(raw.length<29||raw.length>MAX_ENCRYPTED_BYTES)throw Error("Invalid length");
    const modern=raw.subarray(0,MAGIC.length).equals(MAGIC);
    const start=modern?MAGIC.length:0;
    if(raw.length<start+29)throw Error("Invalid length");
    const cipher=createDecipheriv("aes-256-gcm",key,raw.subarray(start,start+12),{authTagLength:16});
    if(modern)cipher.setAAD(aad(id));
    cipher.setAuthTag(raw.subarray(start+12,start+28));
    return Buffer.concat([cipher.update(raw.subarray(start+28)),cipher.final()]);
  }catch{throw Error("Identity photo could not be authenticated.");}
}
