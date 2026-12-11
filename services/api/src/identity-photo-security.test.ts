import { describe,it,expect } from "vitest";
import { randomBytes,randomUUID,createCipheriv } from "node:crypto";
import { mkdtemp,mkdir,rm,writeFile,readFile,symlink,link,chmod } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { decodeIdentityKey,sealIdentityPhoto,openIdentityPhoto,MAX_ENCRYPTED_BYTES } from "./identity-photo-crypto.js";
import { identityDirectory,validateIdentityDirectory,writeIdentityFile,readIdentityFile,deleteIdentityFile } from "./identity-photo-store.js";
describe("Identity photo security (synthetic only)",()=>{
  it("authenticates new envelopes and binds them to their own ID",()=>{
    const key=randomBytes(32),id=randomUUID(),other=randomUUID(),data=Buffer.from("synthetic");
    const a=sealIdentityPhoto(key,id,data),b=sealIdentityPhoto(key,id,data);
    expect(a.equals(b)).toBe(false);
    expect(openIdentityPhoto(key,id,a)).toEqual(data);
    expect(()=>openIdentityPhoto(key,other,a)).toThrow();
    expect(()=>openIdentityPhoto(randomBytes(32),id,a)).toThrow();
    const damaged=Buffer.from(a);damaged[damaged.length-1]^=1;
    expect(()=>openIdentityPhoto(key,id,damaged)).toThrow();
    expect(()=>openIdentityPhoto(key,id,a.subarray(0,20))).toThrow();
    expect(()=>openIdentityPhoto(key,id,Buffer.alloc(MAX_ENCRYPTED_BYTES+1))).toThrow();
  });
  it("keeps historical unversioned files readable and rejects malformed keys",()=>{
    const key=randomBytes(32),iv=randomBytes(12),cipher=createCipheriv("aes-256-gcm",key,iv);
    const data=Buffer.from("legacy synthetic"),enc=Buffer.concat([cipher.update(data),cipher.final()]);
    expect(openIdentityPhoto(key,randomUUID(),Buffer.concat([iv,cipher.getAuthTag(),enc]))).toEqual(data);
    expect(decodeIdentityKey(key.toString("base64"))).toEqual(key);
    for(const bad of ["",key.toString("base64")+"!",randomBytes(31).toString("base64")])
      expect(()=>decodeIdentityKey(bad)).toThrow();
  });
  it("rejects shared, repository and profile locations",()=>{
    expect(()=>identityDirectory(process.cwd())).toThrow();
    expect(()=>identityDirectory(join(tmpdir(),"OneDrive","identity"))).toThrow();
    expect(()=>identityDirectory(process.env.PROFILE_PHOTO_DIR||".profile-photos")).toThrow();
    expect(identityDirectory("")).toMatch(/\.private-verification$/);
  });
  it("uses exclusive writes, refuses traversal, links and unsafe permissions",async()=>{
    const root=await mkdtemp(join(tmpdir(),"tokea-store-test-"));
    const dir=join(root,"private"),other=join(root,"other"),id=randomUUID(),data=Buffer.from("fake ciphertext");
    try{
      await mkdir(other,{mode:0o700});
      await writeIdentityFile(dir,id,data);
      expect(await readIdentityFile(dir,id)).toEqual(data);
      await expect(writeIdentityFile(dir,id,data)).rejects.toThrow();
      await expect(readIdentityFile(dir,"../escape")).rejects.toThrow();
      await expect(deleteIdentityFile(dir,"../escape")).rejects.toThrow();
      if(process.platform!=="win32"){
        const target=join(other,"outside.enc"),linked=randomUUID(),hard=randomUUID();
        await writeFile(target,data,{mode:0o600});
        await symlink(target,join(dir,linked+".enc"));
        await link(target,join(dir,hard+".enc"));
        for(const k of [linked,hard]){
          await expect(readIdentityFile(dir,k)).rejects.toThrow();
          await expect(deleteIdentityFile(dir,k)).rejects.toThrow();
        }
        expect(await readFile(target)).toEqual(data);
        const alias=join(root,"alias");await symlink(dir,alias,"dir");
        await expect(validateIdentityDirectory(alias)).rejects.toThrow();
        await chmod(dir,0o755);
        await expect(validateIdentityDirectory(dir)).rejects.toThrow();
        await chmod(dir,0o700);
      }
      await deleteIdentityFile(dir,id);
      await expect(readIdentityFile(dir,id)).rejects.toThrow();
    }finally{await rm(root,{recursive:true,force:true});}
  });
});
