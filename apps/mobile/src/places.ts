import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "./api";
import type { MappedPlace } from "./sessions";
export type PlaceSuggestion={placeId:string;name:string;area:string};
type Predictions={sessionToken:string;suggestions:PlaceSuggestion[]};
export function usePlaceSuggestions(input:string,enabled:boolean){
  const [matches,setMatches]=useState<PlaceSuggestion[]>([]);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");
  const [retry,setRetry]=useState(0);
  const session=useRef<string|undefined>(undefined);
  const queue=useRef<Promise<void>>(Promise.resolve());
  const generation=useRef(0);
  const reset=useCallback(()=>{
    generation.current++;setMatches([]);setError("");setLoading(false);
  },[]);
  useEffect(()=>{
    const id=++generation.current;
    setMatches([]);setError("");setLoading(false);
    if(!enabled||input.trim().length<3)return;
    setLoading(true);
    const timer=setTimeout(()=>{
      // Serialize requests so delayed responses cannot invalidate the next selection.
      queue.current=queue.current.catch(()=>{}).then(async()=>{
        if(id!==generation.current)return;
        try{
          const result=await api<Predictions>("/v1/places/autocomplete","POST",{input:input.trim(),...(session.current?{sessionToken:session.current}:{})});
          session.current=result.sessionToken;
          if(id===generation.current)setMatches(result.suggestions);
        }catch(e){if(id===generation.current)setError(e instanceof Error?e.message:"Place search unavailable.");}
        finally{if(id===generation.current)setLoading(false);}
      });
    },350);
    return ()=>{clearTimeout(timer);generation.current++;};
  },[input,enabled,retry]);
  const select=useCallback(async(p:PlaceSuggestion)=>{
    generation.current++;setMatches([]);setLoading(false);setError("");
    await queue.current;
    const token=session.current;session.current=undefined;
    if(!token)throw Error("Search again to select a current place.");
    try{return (await api<{place:MappedPlace}>("/v1/places/select","POST",{placeId:p.placeId,sessionToken:token})).place;}
    catch(e){setRetry(v=>v+1);throw e;}
  },[]);
  return {matches,loading,error,select,reset};
}
