import * as SecureStore from "expo-secure-store";
import {localApiUrl,refreshAccessToken,signOut,authGeneration,timedFetch} from "./phone-login";

export type InboxItem = {
  id: string; kind: string; title: string; body: string; route: string;
  createdAt: string; readAt: string | null;
};
const TOKEN_KEY = "tokea_access_token";

/** Populated only by the future real OTP + adult verification sign-in flow. */
export async function getAccessToken() {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function saveVerifiedSessionToken(token: string) {
  if (!token) throw new Error("A verified server-issued access token is required.");
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function clearSessionToken() {
  await signOut();
}

export class ApiRequestError extends Error {
  constructor(public readonly status:number,message:string){super(message);this.name="ApiRequestError";}
}

export async function authenticatedFetch(path:string,method="GET",body?:BodyInit,headers:Record<string,string>={}){
  const epoch=authGeneration(),base=localApiUrl();
  let accessToken=await getAccessToken();
  if(!accessToken)accessToken=await refreshAccessToken();
  if(!accessToken||epoch!==authGeneration())throw Error("Sign in to Tokea to continue.");
  const execute=(token:string)=>timedFetch(base+path,{method,headers:{...headers,Authorization:"Bearer "+token},...(body===undefined?{}:{body})});
  let response=await execute(accessToken);
  if(epoch!==authGeneration())throw Error("Account changed. Please try again.");
  if(response.status===401){
    const renewed=await refreshAccessToken(accessToken);
    if(renewed&&epoch===authGeneration())response=await execute(renewed);
  }
  if(epoch!==authGeneration())throw Error("Account changed. Please try again.");
  if(!response.ok){
    const payload=await response.json().catch(()=>({})) as {error?:unknown};
    throw new ApiRequestError(response.status,response.status===401?"Please sign in again.":typeof payload.error==="string"&&payload.error.length<180?payload.error:`Tokea request failed (${response.status})`);
  }
  return response;
}
export async function api<T>(path:string,method="GET",body?:object):Promise<T>{
  const epoch=authGeneration();
  const result=await (await authenticatedFetch(path,method,body===undefined?undefined:JSON.stringify(body),{"Content-Type":"application/json"})).json() as T;
  if(epoch!==authGeneration())throw Error("Account changed. Please try again.");
  return result;
}

export async function fetchInbox() {
  return (await api<{ notifications: InboxItem[] }>("/v1/notifications")).notifications;
}

export async function markNotificationRead(id: string) {
  return api<{ updated: boolean }>(`/v1/notifications/${encodeURIComponent(id)}/read`, "PATCH");
}

/** Clear the current authenticated inbox badge when Notifications is viewed. */
export async function markAllNotificationsRead() {
  return api<{updated:number}>("/v1/notifications/read-all","PATCH");
}
