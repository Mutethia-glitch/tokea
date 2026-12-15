import * as SecureStore from "expo-secure-store";

const accessKey="tokea_access_token",refreshKey="tokea_refresh_token",userKey="tokea_account_id";
let generation=0,signingOut=false;
let refreshing:Promise<string|null>|null=null;
let writes:Promise<void>=Promise.resolve();
export function authGeneration(){return generation;}
function mutate<T>(operation:()=>Promise<T>):Promise<T>{
  const result=writes.then(operation);writes=result.then(()=>{},()=>{});return result;
}
async function clearStored(){await Promise.all([accessKey,refreshKey,userKey].map(k=>SecureStore.deleteItemAsync(k)));}
export class AuthHttpError extends Error{constructor(readonly status:number,message:string){super(message);}}
export async function timedFetch(url:string,options:RequestInit={}){
  const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),20_000);
  try{return await fetch(url,{...options,signal:controller.signal});}finally{clearTimeout(timer);}
}
export type PhoneLoginSession={accessToken:string;refreshToken:string;expiresInSeconds:number;userId:string;ageVerified:boolean;displayName:string};
export function normalizeKenyanPhone(input:string){
  const raw=input.replace(/[\s()-]/g,"");
  if(/^[71]\d{8}$/.test(raw))return "+254"+raw;
  if(/^0[71]\d{8}$/.test(raw))return "+254"+raw.slice(1);
  if(/^254[71]\d{8}$/.test(raw))return "+"+raw;
  if(/^\+254[71]\d{8}$/.test(raw))return raw;
  throw Error("Enter a Kenyan phone number starting with 07 or 01.");
}
export function localApiUrl(){
  const base=process.env.EXPO_PUBLIC_API_URL;
  const loopback=!!base&&/^http:\/\/(localhost|127\.0\.0\.1|10\.0\.2\.2):\d{2,5}$/.test(base);
  if(!base||!(base.startsWith("https://")||(__DEV__&&process.env.EXPO_PUBLIC_ALLOW_LOOPBACK_HTTP==="true"&&loopback)))
    throw Error("Tokea isn't connected yet. Please check the app setup.");
  return base;
}
async function authCall(path:string,payload:object){
  const res=await timedFetch(localApiUrl()+path,{
    method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload),
  });
  const body=await res.json().catch(()=>({})) as {error?:string;[key:string]:unknown};
  if(!res.ok)throw new AuthHttpError(res.status,typeof body.error==="string"?body.error:"Something went wrong. Please try again.");
  return body;
}
export async function requestLoginCode(phone:string){
  return authCall("/v1/auth/request-code",{phone:normalizeKenyanPhone(phone)});
}
function validTokens(value:Record<string,unknown>){
  if(typeof value.accessToken!=="string"||!value.accessToken||typeof value.refreshToken!=="string"||!value.refreshToken)throw Error("Invalid sign-in response.");
  return {accessToken:value.accessToken,refreshToken:value.refreshToken};
}
export async function completeLogin(phone:string,code:string){
  if(signingOut)throw Error("Sign-out in progress.");
  const epoch=++generation;
  const raw=await authCall("/v1/auth/verify-code",{phone:normalizeKenyanPhone(phone),code});
  const tokens=validTokens(raw);
  if(typeof raw.userId!=="string"||!raw.userId)throw Error("Invalid account response.");
  const result=raw as PhoneLoginSession;
  await mutate(async()=>{
    if(epoch!==generation)throw Error("Sign-in was superseded.");
    // Store rotating refresh token before its associated short-lived token.
    await SecureStore.setItemAsync(refreshKey,tokens.refreshToken);
    await SecureStore.setItemAsync(accessKey,tokens.accessToken);
    await SecureStore.setItemAsync(userKey,result.userId);
  });
  return result;
}
export function refreshAccessToken(rejectedToken?:string):Promise<string|null>{
  if(signingOut)return Promise.resolve(null);
  if(refreshing)return refreshing;
  const epoch=generation;
  refreshing=(async()=>{
    const current=await SecureStore.getItemAsync(accessKey);
    if(epoch!==generation)return null;
    if(rejectedToken&&current&&current!==rejectedToken)return current;
    const secret=await SecureStore.getItemAsync(refreshKey);
    if(!secret||epoch!==generation)return null;
    try{
      const tokens=validTokens(await authCall("/v1/auth/refresh",{refreshToken:secret}));
      return await mutate(async()=>{
        if(epoch!==generation){
          await authCall("/v1/auth/sign-out",{refreshToken:tokens.refreshToken}).catch(()=>{});
          return null;
        }
        await SecureStore.setItemAsync(refreshKey,tokens.refreshToken);
        await SecureStore.setItemAsync(accessKey,tokens.accessToken);
        return tokens.accessToken;
      });
    }catch(error){
      // Connectivity/provider errors must not destroy a valid local refresh session.
      if(error instanceof AuthHttpError&&(error.status===401||error.status===403)){
        await mutate(async()=>{if(epoch===generation){generation++;await clearStored();}});
        return null;
      }
      throw error;
    }
  })().finally(()=>{refreshing=null;});
  return refreshing;
}
export function currentUserId(){return SecureStore.getItemAsync(userKey);}
export async function signOut(){
  if(signingOut)return;
  signingOut=true;generation++;
  try{
    await refreshing?.catch(()=>{});
    const secret=await SecureStore.getItemAsync(refreshKey);
    try{const {unregisterPhonePushForSignOut}=await import("./push");await unregisterPhonePushForSignOut();}catch{/* Push cleanup is best effort; local sign-out must continue. */}
    await mutate(clearStored);
    if(secret)await authCall("/v1/auth/sign-out",{refreshToken:secret}).catch(()=>{});
  }finally{signingOut=false;}
}
