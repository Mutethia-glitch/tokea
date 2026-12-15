import { mkdtemp,rm,mkdir,writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe,it,expect } from "vitest";
import { permitsLocalAvatarSetup,localAvatarKey } from "./profile-photo-config.js";
describe("local-only avatar bootstrap",()=>{
  it("rejects production, external databases and explicit opt-out",()=>{
    const local={DATABASE_URL:"postgresql://local@127.0.0.1/db"};
    expect(permitsLocalAvatarSetup(local)).toBe(true);
    expect(permitsLocalAvatarSetup({...local,NODE_ENV:"production"})).toBe(false);
    expect(permitsLocalAvatarSetup({...local,PROFILE_PHOTOS_AUTO_LOCAL:"false"})).toBe(false);
    expect(permitsLocalAvatarSetup({DATABASE_URL:"postgresql://local@db.example/db"})).toBe(false);
  });
  it("persists one key and refuses replacement when images already exist",async()=>{
    const root=await mkdtemp(join(tmpdir(),"tokea-avatar-key-"));
    try{
      const keyPath=join(root,"secrets","key"),photos=join(root,"photos");
      const key=await localAvatarKey(keyPath,photos,async()=>false);
      expect(Buffer.from(key,"base64")).toHaveLength(32);
      expect(await localAvatarKey(keyPath,photos,async()=>true)).toBe(key);
      await rm(keyPath);
      await mkdir(photos);await writeFile(join(photos,"old.enc"),"synthetic");
      await expect(localAvatarKey(keyPath,photos,async()=>false)).rejects.toThrow("original encryption key");
      await rm(photos,{recursive:true});
      await expect(localAvatarKey(keyPath,photos,async()=>true)).rejects.toThrow("original encryption key");
    }finally{await rm(root,{recursive:true,force:true});}
  });
});
