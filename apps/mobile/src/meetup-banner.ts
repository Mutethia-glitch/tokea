import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { api } from "./api";
import { authGeneration } from "./phone-login";
import type { NativeSession,Category } from "./sessions";
import { DRINK_FALLBACKS,getDrinkBanner,bannerFit,DRINK_PHOTOS } from "./drink-photos";

const MAX_BASE64=4*Math.ceil(2*1024*1024/3);
export type BannerDraft={uri:string;base64:string};

/** The original photo is never persisted by Tokea. OS picker crops/compresses the draft. */
export async function chooseMeetupBanner():Promise<BannerDraft|null>{
  const result=await ImagePicker.launchImageLibraryAsync({mediaTypes:["images"],allowsEditing:true,aspect:[2,1],quality:.65,base64:true,exif:false});
  if(result.canceled)return null;
  const asset=result.assets[0];
  if(!asset?.base64||asset.base64.length>MAX_BASE64)throw Error("Choose a smaller photo (up to 2 MB after compression).");
  return {uri:asset.uri,base64:asset.base64};
}

// Only three authenticated image fetches at once; queued work skips blurred screens.
let running=0;
const queue:(()=>void)[]=[];
function schedule(job:()=>Promise<void>){
  const run=()=>{running++;void job().finally(()=>{running--;queue.shift()?.();});};
  if(running<3)run();else queue.push(run);
}
/** Default image appears immediately; private authenticated display bytes stay in memory. */
export function useMeetupBanner(session:NativeSession|null,fallback:string){
  const id=session?.id,version=session?.bannerVersion,generation=authGeneration();
  const key=JSON.stringify([generation,id,version]);
  const [loaded,setLoaded]=useState<{key:string;uri:string}|null>(null);
  const [failed,setFailed]=useState<string|null>(null);
  const categoryImage=useDefaultDrinkBanner(session?.category);
  useFocusEffect(useCallback(()=>{
    let active=true;setLoaded(null);setFailed(null);
    if(id&&version)schedule(async()=>{
      if(!active||generation!==authGeneration())return;
      try{
        const result=await api<{image:string}>(`/v1/sessions/${encodeURIComponent(id)}/banner?v=${encodeURIComponent(version)}`);
        if(active&&generation===authGeneration()&&typeof result.image==="string"&&result.image.length<=245760)
          setLoaded({key,uri:"data:image/jpeg;base64,"+result.image});
      }catch{/* Keep the category image if the custom image cannot load. */}
    });
    return()=>{active=false;};
  },[id,version,generation,key]));
  const custom=loaded?.key===key&&failed!==key;
  return {uri:custom?loaded.uri:categoryImage.uri||fallback,resizeMode:custom?"cover" as const:categoryImage.resizeMode,onError:()=>custom?setFailed(key):categoryImage.onError()};
}

export function useDefaultDrinkBanner(category?:Category){
  const [failed,setFailed]=useState<{category:Category;uri:string}|null>(null);
  const primary=category?getDrinkBanner(category):"";
  const options=category?[...new Set([primary,DRINK_PHOTOS[category],DRINK_FALLBACKS[category]].filter((u):u is string=>!!u))]:[];
  const index=failed?.category===category?options.indexOf(failed?.uri??"")+1:0;
  const uri=options[Math.min(index,Math.max(0,options.length-1))]??"";
  return {uri,resizeMode:bannerFit(category,uri),onError:()=>{if(category&&index<options.length-1)setFailed({category,uri});}};
}
