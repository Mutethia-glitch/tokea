const EAT=3*3_600_000;
function kenyaDate(date:Date){return new Date(date.getTime()+EAT).toISOString().slice(0,10);}
export function kenyaTime(date:Date){return new Date(date.getTime()+EAT).toISOString().slice(11,16);}
export function todayMeetupStart(time:string,now=new Date()):Date|null{
  if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))return null;
  const start=new Date(kenyaDate(now)+"T"+time+":00+03:00");
  return start.getTime()>=Math.floor(now.getTime()/60_000)*60_000?start:null;
}
export function durationLabel(minutes:number){
  const hours=Math.floor(minutes/60),remainder=minutes%60;
  return [hours?hours+" hr":"",remainder?remainder+" min":""].filter(Boolean).join(" ")||"0 min";
}
export function meetupTimeLabel(startsAt:string,now=new Date()){
  const start=new Date(startsAt);
  const day=kenyaDate(start);
  return (day===kenyaDate(now)?"Today":day)+" · "+kenyaTime(start)+" EAT";
}
