import * as Location from "expo-location";
import type { AreaPoint } from "./sessions";
async function foreground(){
  const permission=await Location.requestForegroundPermissionsAsync();
  if(!permission.granted)throw Error("Location permission is off. You can still browse or post without distance.");
}
function coarse(latitude:number,longitude:number):AreaPoint{
  if(!Number.isFinite(latitude)||!Number.isFinite(longitude)||Math.abs(latitude)>90||Math.abs(longitude)>180)throw Error("Location unavailable.");
  return {latitude:Math.round(latitude*500)/500,longitude:Math.round(longitude*500)/500};
}
export async function currentArea():Promise<AreaPoint>{
  await foreground();
  if(!await Location.hasServicesEnabledAsync())throw Error("Turn on device location to find nearby meetups.");
  const position=await Location.getCurrentPositionAsync({accuracy:Location.Accuracy.Balanced});
  if(position.coords.accuracy!==null&&position.coords.accuracy>500)throw Error("Location is too approximate for distance sorting. Try again or browse without location.");
  return coarse(position.coords.latitude,position.coords.longitude);
}
export async function locatePublicArea(name:string):Promise<AreaPoint>{
  await foreground();
  const matches=await Location.geocodeAsync(name+", Kenya");
  const kenya=matches.filter(p=>p.latitude>=-5&&p.latitude<=5.5&&p.longitude>=33.5&&p.longitude<=42.5);
  if(kenya.length!==1)throw Error("No single matching area found. Use your current public meetup area or publish without distance.");
  return coarse(kenya[0]!.latitude,kenya[0]!.longitude);
}
