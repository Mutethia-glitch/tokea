import type { SharedMeetingPlace } from "./sessions";

// Never derive the public label from arbitrary venue text: only recognized broad areas.
const broadAreas=["Westlands","Kilimani","Kileleshwa","Lavington","Karen","CBD","Parklands","Upper Hill","Ngara","South B","South C","Runda","Nairobi","Mombasa","Kisumu","Nakuru","Eldoret","Thika","Nyeri","Naivasha","Machakos","Malindi","Kitale","Kericho","Nanyuki","Meru"];
export function publicAreaForPlace(name:string){
  const parts=name.split(",").slice(1).map(p=>p.trim().toLowerCase());
  return broadAreas.find(a=>parts.includes(a.toLowerCase()))??"Kenya";
}
export function meetingMapsUrl(place:SharedMeetingPlace){
  const parts=[place.name,...(place.areaLabel&&!place.name.toLowerCase().includes(place.areaLabel.toLowerCase())?[place.areaLabel]:[]),"Kenya"];
  const query=typeof place.latitude==="number"&&typeof place.longitude==="number"?
    place.latitude+","+place.longitude:parts.join(", ");
  return "https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(query);
}
// Only accept explicit coordinate pins or place names from trusted Google Maps URL shapes.
// Short links require network expansion, so users can paste the full URL or enter the place name.
export function parseSelectedPlace(value:string):SharedMeetingPlace|null{
  const input=value.trim();
  if(!input||input.length>2000)return null;
  if(!/^https?:\/\//i.test(input)){
    if(input.length<2||input.length>120||!/\p{L}/u.test(input)||/[\r\n]/.test(input)||input.includes("://"))return null;
    return {name:input};
  }
  try{
    const url=new URL(input);
    if(url.protocol!=="https:"||url.username||url.password||!["www.google.com","google.com","maps.google.com"].includes(url.hostname)||!url.pathname.startsWith("/maps"))return null;
    const query=url.searchParams.get("query")??url.searchParams.get("q")??"";
    const dataPin=url.pathname.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
    const queryPin=query.match(/^(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)$/);
    const pin=dataPin??queryPin;
    const pathName=url.pathname.match(/\/maps\/place\/([^/]+)/)?.[1];
    const name=pathName?decodeURIComponent(pathName.replace(/\+/g," ")):queryPin?"Selected meeting location":query;
    if(pin){
      const latitude=Number(pin[1]),longitude=Number(pin[2]);
      if(latitude< -5||latitude>5.5||longitude<33.5||longitude>42.5)return null;
      return {name:(name.trim()||"Selected meeting location").slice(0,120),latitude,longitude};
    }
    if(name.trim().length>=2&&name.length<=120&&/\p{L}/u.test(name)&&!/[\r\n]/.test(name))return {name:name.trim()};
  }catch{/* Malformed URLs are rejected below. */}
  return null;
}
