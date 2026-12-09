import * as Location from "expo-location";
import * as SecureStore from "expo-secure-store";
import type { AreaPoint, MappedPlace } from "./sessions";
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
  try{label=generalArea((await Location.reverseGeocodeAsync(point))[0]);}catch{}
  return {point,label};
}
export function automaticNearbyArea(){
  if(!pending)pending=detect().finally(()=>{pending=null;});
  return pending;
}
export async function searchPublicPlaces(query:string):Promise<MappedPlace[]>{
  const permission=await Location.getForegroundPermissionsAsync();
  if(!permission.granted)throw Error("Place search needs location permission on this device. Enable it in your phone Settings, then search again.");
  const matches=await Location.geocodeAsync(query.trim()+", Kenya");
  const results:MappedPlace[]=[];
  for(const p of matches.filter(p=>p.latitude>=-5&&p.latitude<=5.5&&p.longitude>=33.5&&p.longitude<=42.5).slice(0,6)){
    let address:Location.LocationGeocodedAddress|undefined;
    try{address=(await Location.reverseGeocodeAsync(p))[0];}catch{}
    const area=generalArea(address);
    const label=[address?.name,address?.street,address?.city].filter(Boolean).join(", ");
    results.push({name:query.trim().slice(0,120),latitude:p.latitude,longitude:p.longitude,areaLabel:area,matchLabel:label||area||"Check this pin on Maps"});
  }
  return results;
}
