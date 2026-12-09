import type { SharedMeetingPlace } from "./sessions";
export function meetingMapsUrl(place:SharedMeetingPlace){
  // Existing precise pins retain exact navigation; new venues are host-entered.
  const query=typeof place.latitude==="number"&&typeof place.longitude==="number"?
    place.latitude+","+place.longitude:[place.name,place.areaLabel,"Kenya"].filter(Boolean).join(", ");
  return "https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(query);
}
