import { Directory,File,Paths } from "expo-file-system";
import * as SecureStore from "expo-secure-store";
import { api } from "./api";
import { currentUserId,authGeneration } from "./phone-login";

export type PublicProfile={id:string;displayName:string;phone:string|null;hasPhoto:boolean;
  photoVersion:string|null;ageVerified:boolean;};
const keyFor=(userId:string)=>"tokea_local_avatar_"+userId;

export async function currentAvatarUri(expectedUserId?:string){
  const epoch=authGeneration(),id=await currentUserId();
  if(!id||(expectedUserId&&id!==expectedUserId)||epoch!==authGeneration())return null;
  const uri=await SecureStore.getItemAsync(keyFor(id));
  if(!uri||epoch!==authGeneration())return null;
  const file=new File(uri);
  return file.exists?uri:null;
}
/** Profile pictures survive app restarts. Identity-check images never use this folder. */
export async function persistProfilePhoto(uri:string){
  const id=await currentUserId();
  if(!id)throw Error("Sign in to save a profile picture.");
  const directory=new Directory(Paths.document,"tokea-profile");
  directory.create({idempotent:true,intermediates:true});
  const src=new File(uri);
  if(!src.exists)throw Error("The selected photo is no longer available.");
  if(src.size>5*1024*1024)throw Error("Use a photo smaller than 5 MB.");
  const destination=new File(directory,id+"-"+Date.now()+".jpg");
  src.copy(destination);
  const old=await SecureStore.getItemAsync(keyFor(id));
  await SecureStore.setItemAsync(keyFor(id),destination.uri);
  if(old&&old!==destination.uri){
    const oldFile=new File(old);
    if(oldFile.exists&&old.startsWith(directory.uri))oldFile.delete();
  }
  return destination.uri;
}
export async function removeLocalProfilePhoto(){
  const id=await currentUserId();
  if(!id)return;
  const uri=await SecureStore.getItemAsync(keyFor(id));
  if(uri){
    const folder=new Directory(Paths.document,"tokea-profile");
    if(uri.startsWith(folder.uri)){
      const photo=new File(uri);if(photo.exists)photo.delete();
    }
  }
  await SecureStore.deleteItemAsync(keyFor(id));
}
export function loadPublicProfile(){return api<PublicProfile>("/v1/me");}
export async function changeDisplayName(name:string){await api("/v1/me","PATCH",{displayName:name.trim()});}
export async function syncProfilePhoto(uri:string){
  const epoch=authGeneration(),id=await currentUserId();
  if(!id||await currentAvatarUri(id)!==uri||epoch!==authGeneration())throw Error("Account or selected photo changed.");
  const photo=new File(uri);
  if(photo.size>5*1024*1024)throw Error("Use a photo smaller than 5 MB.");
  const image=await photo.base64();
  if(epoch!==authGeneration()||await currentAvatarUri(id)!==uri||epoch!==authGeneration())throw Error("Account or selected photo changed.");
  await api<{saved:boolean}>("/v1/me/photo","POST",{image});
  return true;
}
export async function removeSyncedPhoto(){await api("/v1/me/photo","DELETE");}
