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
  try{label=generalArea((await Location.reverseGeocodeAsync(point))[0]);}catch{}
  return {point,label};
}
export function automaticNearbyArea(){
  if(!pending)pending=detect().finally(()=>{pending=null;});
  return pending;
}
