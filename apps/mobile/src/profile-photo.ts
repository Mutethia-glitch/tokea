import { Directory,File,Paths } from "expo-file-system";
import * as SecureStore from "expo-secure-store";
import { api } from "./api";
import { currentUserId,authGeneration } from "./phone-login";
import { avatarSyncAction } from "./avatar-sync-policy";

export type PublicProfile={id:string;displayName:string;phone:string|null;hasPhoto:boolean;
  photoVersion:string|null;ageVerified:boolean;};
const keyFor=(userId:string)=>"tokea_local_avatar_"+userId;
const syncedKey=(userId:string)=>"tokea_avatar_synced_"+userId;
let queue:Promise<unknown>=Promise.resolve();
function serialize<T>(work:()=>Promise<T>):Promise<T>{const task=queue.then(work,work);queue=task.catch(()=>{});return task;}
let automatic:Promise<boolean>|null=null;
let lastAttempt=0,lastEpoch=-1;

export async function currentAvatarUri(expectedUserId?:string){
  const epoch=authGeneration(),id=await currentUserId();
  if(!id||(expectedUserId&&id!==expectedUserId)||epoch!==authGeneration())return null;
  const uri=await SecureStore.getItemAsync(keyFor(id));
  if(!uri||epoch!==authGeneration())return null;
  const file=new File(uri);
  return file.exists?uri:null;
}
/** A confirmed local copy is not a pending upload; check the current account after storage reads. */
export async function isConfirmedAvatar(uri:string,userId:string){
  const epoch=authGeneration();
  if(await currentUserId()!==userId||epoch!==authGeneration())return false;
  const marker=await SecureStore.getItemAsync(syncedKey(userId));
  return epoch===authGeneration()&&marker===uri;
}
/** Profile pictures survive app restarts. Identity-check images never use this folder. */
export function persistProfilePhoto(uri:string){
  const epoch=authGeneration();return serialize(async()=>{
  const id=await currentUserId();
  if(!id||epoch!==authGeneration())throw Error("Sign in to save a profile picture.");
  const directory=new Directory(Paths.document,"tokea-profile");
  directory.create({idempotent:true,intermediates:true});
  const src=new File(uri);
  if(!src.exists)throw Error("The selected photo is no longer available.");
  if(src.size>5*1024*1024)throw Error("Use a photo smaller than 5 MB.");
  const destination=new File(directory,id+"-"+Date.now()+".jpg");
  src.copy(destination);
  const old=await SecureStore.getItemAsync(keyFor(id));
  if(epoch!==authGeneration()){destination.delete();throw Error("Account changed.");}
  await SecureStore.setItemAsync(keyFor(id),destination.uri);
  await SecureStore.deleteItemAsync(syncedKey(id));
  if(old&&old!==destination.uri){
    const oldFile=new File(old);
    if(oldFile.exists&&old.startsWith(directory.uri))oldFile.delete();
  }
  return destination.uri;
  });
}
async function removeLocalProfilePhoto(id:string){
  const uri=await SecureStore.getItemAsync(keyFor(id));
  if(uri){
    const folder=new Directory(Paths.document,"tokea-profile");
    if(uri.startsWith(folder.uri)){
      const photo=new File(uri);if(photo.exists)photo.delete();
    }
  }
  await SecureStore.deleteItemAsync(keyFor(id));
  await SecureStore.deleteItemAsync(syncedKey(id));
}
export function loadPublicProfile(){return api<PublicProfile>("/v1/me");}
export async function changeDisplayName(name:string){await api("/v1/me","PATCH",{displayName:name.trim()});}
async function uploadProfilePhoto(uri:string,epoch:number){
  const id=await currentUserId();
  if(!id||await currentAvatarUri(id)!==uri||epoch!==authGeneration())throw Error("Account or selected photo changed.");
  const photo=new File(uri);
  if(photo.size>5*1024*1024)throw Error("Use a photo smaller than 5 MB.");
  const image=await photo.base64();
  if(epoch!==authGeneration()||await currentAvatarUri(id)!==uri||epoch!==authGeneration())throw Error("Account or selected photo changed.");
  const result=await api<{saved:boolean}>("/v1/me/photo","POST",{image});
  if(!result.saved)throw Error("Photo sync was not confirmed.");
  if(epoch!==authGeneration()||await currentAvatarUri(id)!==uri)throw Error("Account or selected photo changed.");
  await SecureStore.setItemAsync(syncedKey(id),uri);
  return true;
}
export function syncProfilePhoto(uri:string){const epoch=authGeneration();return serialize(()=>uploadProfilePhoto(uri,epoch));}
/** Retry while the app is in use; no background upload service or repeated successful uploads. */
export function ensureProfilePhotoSynced(){
  const epoch=authGeneration();
  if(automatic&&lastEpoch===epoch)return automatic;
  if(lastEpoch===epoch&&Date.now()-lastAttempt<15_000)return Promise.resolve(false);
  lastEpoch=epoch;lastAttempt=Date.now();
  const task=serialize(async()=>{
    const id=await currentUserId();
    if(!id||epoch!==authGeneration())return false;
    const uri=await currentAvatarUri(id);
    if(!uri||epoch!==authGeneration())return false;
    const action=avatarSyncAction(uri,await SecureStore.getItemAsync(syncedKey(id)));
    if(epoch!==authGeneration())return false;
    if(action==="reconcile"){
      const profile=await loadPublicProfile();
      if(profile.id!==id||epoch!==authGeneration())return false;
      // A deletion on another device must not be undone by a previously synced copy.
      if(!profile.hasPhoto&&await currentAvatarUri(id)===uri&&epoch===authGeneration()){
        await removeLocalProfilePhoto(id);
        return true;
      }
      return false;
    }
    return action==="upload"?uploadProfilePhoto(uri,epoch):false;
  });
  automatic=task;
  void task.finally(()=>{if(automatic===task)automatic=null;}).catch(()=>{});
  return task;
}
/** Serialize public deletion and local deletion with in-flight upload. */
export function removeSyncedPhoto(){
  const epoch=authGeneration();
  return serialize(async()=>{
    const id=await currentUserId();
    if(!id||epoch!==authGeneration())throw Error("Account changed.");
    await api("/v1/me/photo","DELETE");
    if(epoch!==authGeneration())throw Error("Account changed.");
    await removeLocalProfilePhoto(id);
  });
}
