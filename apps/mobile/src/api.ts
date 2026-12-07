import * as SecureStore from "expo-secure-store";
import {localApiUrl,refreshAccessToken,signOut} from "./phone-login";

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

export async function api<T>(path: string, method = "GET", body?: object): Promise<T> {
  const base=localApiUrl();
  let accessToken=await getAccessToken();
  if(!accessToken)accessToken=await refreshAccessToken();
  if(!accessToken)throw Error("Sign in to Tokea to continue.");
  const execute=(token:string)=>fetch(`${base}${path}`,{
    method,headers:{Authorization:`Bearer ${token}`,"Content-Type":"application/json"},
    ...(body?{body:JSON.stringify(body)}:{}),
  });
  let response=await execute(accessToken);
  if(response.status===401){
    const renewed=await refreshAccessToken();
    if(renewed)response=await execute(renewed);
  }
  if (!response.ok) {
    let message = "";
    try {
      const payload = await response.json() as { error?: unknown };
      if (typeof payload.error === "string" && payload.error.length < 180) message = payload.error;
    } catch { /* Server response was not JSON. */ }
    throw Error(response.status === 401 ? "Please sign in again." :
      message || `Tokea request failed (${response.status})`);
  }
  return response.json() as Promise<T>;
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
