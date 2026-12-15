import * as Location from "expo-location";
import * as SecureStore from "expo-secure-store";
import type { AreaPoint } from "./sessions";
const ASKED="tokea_location_permission_asked_v1";
let pending:Promise<{point:AreaPoint;label:string}|null>|null=null;
function generalArea(address:Location.LocationGeocodedAddress|undefined){
  return (address?.district||address?.subregion||address?.city||address?.region||"").trim().slice(0,80);
}
async function detect(){
  let permission=await Location.getForegroundPermissionsAsync();
  if(!permission.granted&&permission.canAskAgain&&!(await SecureStore.getItemAsync(ASKED))){
    await SecureStore.setItemAsync(ASKED,"1");
    permission=await Location.requestForegroundPermissionsAsync();
  }
  if(!permission.granted||!await Location.hasServicesEnabledAsync())return null;
  const pos=await Location.getCurrentPositionAsync({accuracy:Location.Accuracy.Balanced});
  if(pos.coords.accuracy!==null&&pos.coords.accuracy>500)return null;
  const point={latitude:Math.round(pos.coords.latitude*500)/500,longitude:Math.round(pos.coords.longitude*500)/500};
  let label="";
  try{label=generalArea((await Location.reverseGeocodeAsync(point))[0]);}catch{/* Reverse geocoding is optional; retain the coarse point without a label. */}
  return {point,label};
}
export function automaticNearbyArea(){
  if(!pending)pending=detect().finally(()=>{pending=null;});
  return pending;
}

// Optional, best-effort general area only. Never look up the private venue name.
// No Places API/key and no new permission prompt; publish still works if unavailable.
export async function approximateNamedArea(label:string):Promise<AreaPoint|undefined>{
  let timer:ReturnType<typeof setTimeout>|undefined;
  try{
    if(!(await Location.getForegroundPermissionsAsync()).granted)return undefined;
    const result=await Promise.race([Location.geocodeAsync(label+", Kenya"),new Promise<never[]> (resolve=>{timer=setTimeout(()=>resolve([]),3500);})]);
    const matches=result.filter(p=>p.latitude>=-5&&p.latitude<=5.5&&p.longitude>=33.5&&p.longitude<=42.5);
    if(matches.length!==1)return undefined;
    return {latitude:Math.round(matches[0]!.latitude*100)/100,longitude:Math.round(matches[0]!.longitude*100)/100};
  }catch{return undefined;}finally{if(timer)clearTimeout(timer);}
}

// Explicit foreground-only sharing. No background tracking or persisted device history.
export async function currentMeetingPosition():Promise<AreaPoint>{
  const permission=await Location.requestForegroundPermissionsAsync();
  if(!permission.granted)throw new Error("Allow location access to send your current position.");
  if(!await Location.hasServicesEnabledAsync())throw new Error("Turn on device location and try again.");
  let timer:ReturnType<typeof setTimeout>|undefined;
  try{
    const pos=await Promise.race([Location.getCurrentPositionAsync({accuracy:Location.Accuracy.High}),new Promise<never>((_,reject)=>{timer=setTimeout(()=>reject(new Error("Could not get a GPS fix. Try again outdoors.")),15000);})]);
    const {latitude,longitude,accuracy}=pos.coords;
    if(!Number.isFinite(latitude)||!Number.isFinite(longitude)||latitude< -5||latitude>5.5||longitude<33.5||longitude>42.5)throw new Error("Choose a meeting location in Kenya.");
    if(accuracy===null||accuracy>100)throw new Error("Your GPS position is not accurate enough. Try again or choose a place.");
    return {latitude,longitude};
  }finally{if(timer)clearTimeout(timer);}
}
