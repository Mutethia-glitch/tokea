import { useCallback, useState } from "react";
import { Image, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { api } from "./api";
import { authGeneration } from "./phone-login";
import { currentAvatarUri,isConfirmedAvatar } from "./profile-photo";
import { avatarDisplayOrder } from "./avatar-sync-policy";
import { colors } from "./theme";

/** Account-fenced local owner fallback; other members receive only the authenticated server photo. */
export function PersonAvatar({userId,name,hasPhoto=false,photoVersion,localUri,size=44,cornerRadius}:{
 userId:string;name:string;hasPhoto?:boolean;photoVersion?:string|null;localUri?:string|null;size?:number;cornerRadius?:number;
}){
  const generation=authGeneration();
  const key=JSON.stringify([generation,userId,photoVersion,hasPhoto,localUri]);
  const [loaded,setLoaded]=useState<{key:string;local:string|null;remote:string|null;confirmed:boolean}|null>(null);
  const [bad,setBad]=useState<{key:string;uris:string[]}|null>(null);
  useFocusEffect(useCallback(()=>{
    let active=true;
    setLoaded(null);setBad(null);
    if(userId)void (async()=>{
      let own:string|null=null,confirmed=false;
      try{own=await currentAvatarUri(userId);if(own)confirmed=await isConfirmedAvatar(own,userId);}catch{own=null;/* use server photo */}
      if(!active||generation!==authGeneration())return;
      setLoaded({key,local:own,remote:null,confirmed});
      if(!hasPhoto)return;
      try{
        const response=await api<{image:string}>("/v1/users/"+encodeURIComponent(userId)+"/photo?format=base64&v="+encodeURIComponent(photoVersion??"1"));
        if(active&&generation===authGeneration()&&typeof response.image==="string"&&response.image.length>=4&&response.image.length<=2796204)
          setLoaded({key,local:own,remote:"data:image/jpeg;base64,"+response.image,confirmed});
      }catch{/* local photo or initials remain visible */}
    })();
    return()=>{active=false;};
  },[key,userId,hasPhoto,photoVersion,generation]));
  const record=loaded?.key===key?loaded:null;
  const uri=avatarDisplayOrder(record?.local??null,record?.remote??null,record?.confirmed??false,hasPhoto).find(u=>u&&!(bad?.key===key&&bad.uris.includes(u)))??null;
  const initials=name.trim().split(/\s+/).slice(0,2).map(x=>x[0]?.toUpperCase()??"").join("")||"T";
  return <View style={{width:size,height:size,borderRadius:cornerRadius??size/2,overflow:"hidden",
    borderWidth:1,borderColor:colors.border,backgroundColor:colors.brandSoft,
    alignItems:"center",justifyContent:"center"}}>
    {uri?<Image key={key+uri.slice(0,80)} source={{uri}} resizeMode="cover" onError={()=>setBad(old=>({key,uris:[...(old?.key===key?old.uris:[]),uri]}))}
      style={{width:size,height:size}}/>:
      <Text style={{fontWeight:"700",fontSize:size*0.33,color:colors.brand}}>{initials}</Text>}
  </View>;
}
