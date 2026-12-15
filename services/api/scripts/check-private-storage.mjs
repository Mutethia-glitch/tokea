// Read-only local configuration check. Never print keys, paths or member records.
import { identityDirectory,validateIdentityDirectory } from "../src/identity-photo-store.ts";
import { decodeIdentityKey } from "../src/identity-photo-crypto.ts";
try{
  if(process.env.VERIFICATION_UPLOADS_ENABLED!=="false")throw Error("Intake must remain disabled.");
  const dir=identityDirectory();
  const exists=await validateIdentityDirectory(dir);
  const key=process.env.VERIFICATION_ENCRYPTION_KEY_BASE64;
  if(key){
    decodeIdentityKey(key);
    if(key===process.env.PROFILE_PHOTO_KEY_BASE64)throw Error("Identity and profile keys must differ.");
  }
  console.log("New ID uploads: DISABLED");
  console.log("Private storage path: PASS (location policy)");
  console.log("Private storage directory:",exists?"exists; path checks passed":"not created (acceptable with no existing documents)");
  console.log("Encryption key:",key?"format valid; no key printed":"not configured; intake remains blocked");
  console.log("Windows ACL / cloud permissions: not independently verified.");
  console.log("PASS: local storage configuration check. Not production approval.");
}catch(e){console.error("FAIL: local identity storage configuration requires review.");process.exitCode=1;}
