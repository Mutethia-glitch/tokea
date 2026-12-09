import { randomUUID } from "node:crypto";
import { z } from "zod";
import { ApiError } from "./auth.js";

const placeId=z.string().min(1).max(512).regex(/^[A-Za-z0-9_-]+$/);
export const autocompleteInput=z.object({input:z.string().trim().min(3).max(120),sessionToken:z.uuid().optional()}).strict();
export const selectionInput=z.object({placeId,sessionToken:z.uuid()}).strict();
type Session={owner:string;expires:number;ids:Set<string>;busy:boolean};
const sessions=new Map<string,Session>();
const perMember=new Map<string,{minute:number;count:number}>();
let day="",daily=0;
const minuteLimit=30,sessionLifetime=180_000,maxSessions=500;
function configuration(){
  const key=process.env.GOOGLE_PLACES_API_KEY?.trim();
  if(process.env.GOOGLE_PLACES_ENABLED!=="true"||!key)throw new ApiError(503,"Place search is not available yet.");
  const cap=Number(process.env.GOOGLE_PLACES_DAILY_LIMIT??"100");
  if(!Number.isInteger(cap)||cap<1||cap>10_000)throw new ApiError(503,"Place search is not configured.");
  return {key,cap};
}
function consume(actor:string,cap:number){
  const now=Date.now(),d=new Date(now).toISOString().slice(0,10),m=Math.floor(now/60_000);
  if(d!==day){day=d;daily=0;}
  for(const [id,s] of perMember)if(s.minute!==m)perMember.delete(id);
  const record=perMember.get(actor)??{minute:m,count:0};
  if(record.count>=minuteLimit||daily>=cap)throw new ApiError(429,"Place search limit reached. Please try again later.");
  daily++;record.count++;perMember.set(actor,record);
}
async function provider(path:string,key:string,mask:string,body?:object){
  try{
    const response=await fetch("https://places.googleapis.com/v1/"+path,{
      method:body?"POST":"GET",headers:{"X-Goog-Api-Key":key,"X-Goog-FieldMask":mask,"Content-Type":"application/json"},
      ...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(6500),
    });
    if(!response.ok)throw new ApiError(response.status===429?429:503,"Google place search is temporarily unavailable.");
    return await response.json() as unknown;
  }catch(e){if(e instanceof ApiError)throw e;throw new ApiError(503,"Google place search is temporarily unavailable.");}
}
const predictions=z.object({suggestions:z.array(z.object({placePrediction:z.object({
  placeId,text:z.object({text:z.string()}),
  structuredFormat:z.object({mainText:z.object({text:z.string()}),secondaryText:z.object({text:z.string()}).optional()}).optional(),
}).optional()})).optional()});
const details=z.object({displayName:z.object({text:z.string()}),formattedAddress:z.string().optional(),
  location:z.object({latitude:z.number().min(-5).max(5.5),longitude:z.number().min(33.5).max(42.5)}),
  addressComponents:z.array(z.object({longText:z.string(),shortText:z.string().optional(),types:z.array(z.string())})),
  attributions:z.array(z.object({provider:z.string().optional(),providerUri:z.string().optional()})).optional(),
});
function prune(){const now=Date.now();for(const [token,s] of sessions)if(s.expires<=now)sessions.delete(token);}
export async function autocompletePlaces(actor:string,input:z.infer<typeof autocompleteInput>){
  const {key,cap}=configuration();prune();
  let token=input.sessionToken,s=token?sessions.get(token):undefined;
  if(token&&s&&s.owner!==actor)throw new ApiError(403,"Search session unavailable.");
  if(!s){
    if(sessions.size>=maxSessions)throw new ApiError(429,"Place search is busy. Try again shortly.");
    token=randomUUID();s={owner:actor,expires:Date.now()+sessionLifetime,ids:new Set(),busy:false};sessions.set(token,s);
  }
  if(s.busy)throw new ApiError(429,"Search is busy. Try again shortly.");
  consume(actor,cap);s.busy=true;s.ids.clear();
  try{
    const raw=await provider("places:autocomplete",key,"suggestions.placePrediction.placeId,suggestions.placePrediction.text,suggestions.placePrediction.structuredFormat",{
      input:input.input,sessionToken:token,includedRegionCodes:["ke"],languageCode:"en",regionCode:"ke",includeQueryPredictions:false,
    });
    const parsed=predictions.safeParse(raw);
    if(!parsed.success)throw new ApiError(503,"Place search returned an unexpected response.");
    const suggestions=(parsed.data.suggestions??[]).flatMap(x=>x.placePrediction?[{
      placeId:x.placePrediction.placeId,name:(x.placePrediction.structuredFormat?.mainText.text??x.placePrediction.text.text).slice(0,160),
      area:(x.placePrediction.structuredFormat?.secondaryText?.text??x.placePrediction.text.text).slice(0,240),
    }]:[]).slice(0,5);
    for(const item of suggestions)s.ids.add(item.placeId);
    return {sessionToken:token!,suggestions};
  }finally{s.busy=false;}
}
export async function resolvePlace(actor:string,input:z.infer<typeof selectionInput>){
  const {key,cap}=configuration();prune();
  const s=sessions.get(input.sessionToken);
  if(!s||s.owner!==actor||s.busy||!s.ids.has(input.placeId))throw new ApiError(409,"Search again to select a current result.");
  consume(actor,cap);
  // A selection consumes the search session exactly once. No retries on a billed request.
  sessions.delete(input.sessionToken);
  const params=new URLSearchParams({sessionToken:input.sessionToken,languageCode:"en",regionCode:"ke"});
  const raw=await provider("places/"+encodeURIComponent(input.placeId)+"?"+params,key,"displayName,formattedAddress,location,addressComponents,attributions");
  const result=details.safeParse(raw);
  if(!result.success)throw new ApiError(422,"Choose a mapped public venue in Kenya.");
  const p=result.data;
  if(!p.addressComponents.some(x=>x.types.includes("country")&&x.shortText==="KE"))throw new ApiError(422,"Choose a mapped public venue in Kenya.");
  const label=["neighborhood","sublocality_level_2","sublocality_level_1","sublocality","locality","administrative_area_level_2","administrative_area_level_1"]
    .map(type=>p.addressComponents.find(x=>x.types.includes(type))?.longText).find(Boolean)??"";
  // Only this interactive selection response contains the provider's details.
  return {place:{name:p.displayName.text.slice(0,120),...p.location,areaLabel:label.slice(0,80),
    matchLabel:(p.formattedAddress??"").slice(0,240),attributions:(p.attributions??[]).map(x=>({provider:x.provider??"",providerUri:x.providerUri??""})).filter(x=>x.provider)}};
}
