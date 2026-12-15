import type { NativeMessage } from "./sessions";
export function chatDay(iso:string){return new Date(Date.parse(iso)+3*3600000).toISOString().slice(0,10);}
export function startsMessageGroup(previous:NativeMessage|undefined,current:NativeMessage){
  return !previous||previous.authorId!==current.authorId||chatDay(previous.createdAt)!==chatDay(current.createdAt)||Date.parse(current.createdAt)-Date.parse(previous.createdAt)>5*60_000;
}
export function chatDateLabel(iso:string){return new Date(iso).toLocaleDateString("en-KE",{timeZone:"Africa/Nairobi",month:"long",day:"numeric",year:"numeric"});}
export function chatTimeLabel(iso:string){return new Date(iso).toLocaleTimeString("en-KE",{timeZone:"Africa/Nairobi",hour:"numeric",minute:"2-digit"});}
