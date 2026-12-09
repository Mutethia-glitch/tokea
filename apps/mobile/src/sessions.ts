import { api } from "./api";

export const CATEGORIES=[
  "Beer","Wine","Cocktails","Muratina","Whiskey","Vodka","Gin","Rum","Tequila",
  "Brandy","Spirits","Coffee","Soft drinks","Tea",
] as const;
export type Category=(typeof CATEGORIES)[number];
export const NEIGHBOURHOODS=[
  "Westlands","Kilimani","Kileleshwa","Lavington","Karen","CBD",
  "Parklands","Upper Hill","Ngara","South B","South C","Runda",
] as const;
export type Neighbourhood=(typeof NEIGHBOURHOODS)[number];
export type AreaPoint={latitude:number;longitude:number};
export type VenuePin=AreaPoint&{name:string};
export type MappedPlace=VenuePin&{areaLabel:string;matchLabel:string;attributions?:{provider:string;providerUri:string}[]};

export type NativeSession={
  id:string;hostId:string;hostName:string;hostHasPhoto:boolean;hostPhotoVersion:string|null;isHost:boolean;title:string;category:Category;
  neighbourhood:string;guestCapacity:number;seatsLeft:number;status:"open"|"paused"|"ended";
  bio?:string;startsAt:string;endsAt:string;distanceLabel?:string|null;hostVerified?:boolean;
};
export type NativeRequest={
  id:string;sessionId:string;title:string;category:Category;neighbourhood:string;
  hostId:string;hostName:string;applicantId:string;applicantName:string;
  partySize:number;intro:string;status:"pending"|"accepted"|"declined"|"cancelled";createdAt:string;
};
export type NativeMessage={
  id:string;sessionId:string;authorId:string;authorName:string;text:string;createdAt:string;location?:VenuePin;
};

export function listSessions(category?:Category,viewer?:AreaPoint) {
  if(viewer)return api<{sessions:NativeSession[]}>("/v1/sessions/nearby","POST",{...(category?{category}:{}),viewer});
  return api<{sessions:NativeSession[]}>(`/v1/sessions${category?`?category=${encodeURIComponent(category)}`:""}`);
}
export function listMyMeetups(){return api<{sessions:NativeSession[]}>("/v1/sessions/mine");}
export function takeDownMeetup(id:string){return api<{cancelled:boolean}>(`/v1/sessions/${encodeURIComponent(id)}`,"DELETE");}
export async function loadSession(id:string) {
  return (await api<{session:NativeSession}>(`/v1/sessions/${encodeURIComponent(id)}`)).session;
}
export function publishSession(input:{
  title:string;category:Category;neighbourhood:string;
  guestCapacity:number;startsAt:string;endsAt:string;area?:AreaPoint;bio?:string;venue?:VenuePin;
}) {return api<{id:string}>("/v1/sessions","POST",input);}
export function listRequests() {
  return api<{incoming:NativeRequest[];sent:NativeRequest[]}>("/v1/requests");
}
export function requestToJoin(sessionId:string,partySize:number,intro:string) {
  return api<{requestId:string;status:"pending"}>(`/v1/sessions/${encodeURIComponent(sessionId)}/requests`,"POST",{partySize,intro});
}
export function decideRequest(sessionId:string,requestId:string,decision:"accepted"|"declined") {
  return api<{decision:string}>(`/v1/sessions/${encodeURIComponent(sessionId)}/requests/${encodeURIComponent(requestId)}/decision`,
    "POST",{decision});
}
export function cancelRequest(requestId:string) {
  return api<{cancelled:boolean}>(`/v1/requests/${encodeURIComponent(requestId)}/cancel`,"PATCH");
}
export async function loadChat(sessionId:string) {
  return api<{messages:NativeMessage[];canShareLocation?:boolean}>(`/v1/sessions/${encodeURIComponent(sessionId)}/messages`);
}
export async function listMessages(sessionId:string) {return (await loadChat(sessionId)).messages;}
export function shareMeetupLocation(sessionId:string){return api<{sent:boolean}>(`/v1/sessions/${encodeURIComponent(sessionId)}/share-location`,"POST");}
export async function sendMessage(sessionId:string,text:string) {
  return (await api<{message:NativeMessage}>(`/v1/sessions/${encodeURIComponent(sessionId)}/messages`,"POST",{text})).message;
}
