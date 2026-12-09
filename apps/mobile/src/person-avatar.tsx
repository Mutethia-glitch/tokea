import { useEffect, useState } from "react";
import { Image, Text, View } from "react-native";
import { authenticatedFetch } from "./api";
import { authGeneration } from "./phone-login";
import { colors } from "./theme";

/** Keep authenticated avatar bytes in memory, not an on-disk public image cache. */
const alphabet="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function jpegDataUri(bytes:Uint8Array){
  let encoded="";
  for(let i=0;i<bytes.length;i+=3){
    const a=bytes[i]!,b=bytes[i+1]??0,c=bytes[i+2]??0;
    encoded+=alphabet[a>>2]+alphabet[((a&3)<<4)|(b>>4)]+(i+1<bytes.length?alphabet[((b&15)<<2)|(c>>6)]:"=")+(i+2<bytes.length?alphabet[c&63]:"=");
  }
  return "data:image/jpeg;base64,"+encoded;
}
export function PersonAvatar({userId,name,hasPhoto=false,photoVersion,localUri,size=44,cornerRadius}:{
 userId:string;name:string;hasPhoto?:boolean;photoVersion?:string|null;localUri?:string|null;size?:number;cornerRadius?:number;
}){
  const generation=authGeneration();
  const key=JSON.stringify([generation,userId,photoVersion,hasPhoto,localUri]);
  const [loaded,setLoaded]=useState<{key:string;uri:string}|null>(null);
  const [broken,setBroken]=useState<string|null>(null);
  useEffect(()=>{
    let active=true;
    setLoaded(null);setBroken(null);
    if(hasPhoto&&!localUri&&userId)void (async()=>{
      try{
        const response=await authenticatedFetch("/v1/users/"+encodeURIComponent(userId)+"/photo?v="+encodeURIComponent(photoVersion??"1"));
        if(!response.headers.get("content-type")?.toLowerCase().startsWith("image/jpeg"))return;
        const bytes=new Uint8Array(await response.arrayBuffer());
        if(!bytes.length||bytes.length>2*1024*1024||!active||generation!==authGeneration())return;
        setLoaded({key,uri:jpegDataUri(bytes)});
      }catch{/* No photo or transient request failure: keep the initials fallback. */}
    })();
    return()=>{active=false;};
  },[key,userId,hasPhoto,photoVersion,localUri,generation]);
  const uri=broken===key?null:localUri??(loaded?.key===key?loaded.uri:null);
  const initials=name.trim().split(/\s+/).slice(0,2).map(x=>x[0]?.toUpperCase()??"").join("")||"T";
  return <View style={{width:size,height:size,borderRadius:cornerRadius??size/2,overflow:"hidden",
    borderWidth:1,borderColor:colors.border,backgroundColor:colors.brandSoft,
    alignItems:"center",justifyContent:"center"}}>
    {uri?<Image key={key} source={{uri}} resizeMode="cover" onError={()=>setBroken(key)}
      style={{width:size,height:size}}/>:
      <Text style={{fontWeight:"700",fontSize:size*0.33,color:colors.brand}}>{initials}</Text>}
  </View>;
}
