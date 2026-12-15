import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, AppState, Image, Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router, useFocusEffect } from "expo-router";
import { EmptyState, Eyebrow, Screen, SectionHeading } from "@/ui";
import { colors, layout, space } from "@/theme";
import { TokeaLogo } from "@/branding";
import { Pill, SessionCard, MessageBox } from "@/native-cards";
import { CATEGORIES, listSessions, type Category, type NativeSession, type AreaPoint } from "@/sessions";
import { fetchInbox, getAccessToken } from "@/api";
import { getVerificationStatus, type VerificationStatus } from "@/verification";
import { syncPhoneNotificationPermissions } from "@/push";
import { automaticNearbyArea } from "@/device-location";
import { refreshAccessToken } from "@/phone-login";
import { getDrinkBanner } from "@/drink-photos";
import { ensureProfilePhotoSynced } from "@/profile-photo";

// Start warming a small set of distinct public banners without blocking the UI.
const warming=new Set<string>();
function warmVisibleBanners(sessions:NativeSession[]){
  const urls=[...new Set(sessions.map(s=>getDrinkBanner(s.category)))].filter(url=>url.startsWith("https://")).slice(0,4);
  for(const url of urls){if(warming.has(url))continue;warming.add(url);void Image.prefetch(url).then(ok=>{if(!ok)warming.delete(url);}).catch(()=>warming.delete(url));}
}

export default function DiscoverScreen(){
  const [category,setCategory]=useState<Category|undefined>(undefined);
  const [sessions,setSessions]=useState<NativeSession[]>([]);
  const [busy,setBusy]=useState(true);
  const [error,setError]=useState<string|null>(null);
  const [verification,setVerification]=useState<VerificationStatus|null>(null);
  const [signedIn,setSignedIn]=useState<boolean|null>(null);
  const [unreadCount,setUnreadCount]=useState(0);
  const [viewer,setViewer]=useState<AreaPoint|undefined>();
  const [locationMessage,setLocationMessage]=useState("");
  const generation=useRef(0);
  useEffect(()=>{
    if(signedIn!==true)return;
    let active=true;
    const update=async()=>{
      try{
        const result=await automaticNearbyArea();
        if(!active)return;
        setLocationMessage(result?result.label?"Near "+result.label:"Meetups near you":"Location unavailable · showing all meetups");
        setViewer(old=>old?.latitude===result?.point.latitude&&old?.longitude===result?.point.longitude?old:result?.point);
      }catch{if(active){setViewer(undefined);setLocationMessage("Location unavailable · showing all meetups");}}
    };
    void update();
    const sub=AppState.addEventListener("change",state=>{if(state==="active")void update();});
    return()=>{active=false;sub.remove();};
  },[signedIn]);
  const refresh=useCallback(async()=>{
    const request=++generation.current;
    setBusy(true);setError(null);
    try{const next=(await listSessions(category,viewer)).sessions;if(request===generation.current){warmVisibleBanners(next);setSessions(next);}}
    catch(e){if(request===generation.current)setError(e instanceof Error?e.message:"Unable to load sessions.");}
    finally{if(request===generation.current)setBusy(false);}
  },[category,viewer]);

  useFocusEffect(useCallback(()=>{
    let active=true;
    void getAccessToken().then(t=>t??refreshAccessToken()).then(t=>{
      if(!active)return;
      if(!t){generation.current++;setSessions([]);setViewer(undefined);setVerification(null);setUnreadCount(0);setSignedIn(false);router.replace("/welcome");return;}
      setSignedIn(true);
      void syncPhoneNotificationPermissions();
      void refresh();
      void ensureProfilePhotoSynced().then(synced=>{if(synced&&active)void refresh();}).catch(()=>{});
      void fetchInbox().then(items=>{
        if(active)setUnreadCount(items.filter(item=>item.readAt===null).length);
      }).catch(()=>{});
      void getVerificationStatus().then(s=>{if(active)setVerification(s);})
        .catch(()=>{if(active)setVerification(null);});
    }).catch(()=>{if(active){setSignedIn(false);router.replace("/welcome");}});
    return ()=>{active=false;generation.current++;};
  },[refresh]));

  if(signedIn!==true)return <Screen><ActivityIndicator color={colors.brand} style={{marginTop:32}}/></Screen>;

  return <Screen>
    <ScrollView scrollsChildToFocus={false} removeClippedSubviews={false} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom:layout.scrollBottom}}>
      <View style={{flexDirection:"row",alignItems:"center",justifyContent:"space-between",
        paddingTop:space.xs,marginBottom:layout.sectionGap}}>
        <TokeaLogo size={28}/>
        <Pressable testID="tokea-notifications-button"
          onPress={()=>router.navigate("/notifications")}
          accessibilityRole="button"
          accessibilityLabel={unreadCount>0?"Notifications, "+unreadCount+" unread":"Open notifications"}
          hitSlop={12}
          style={({pressed})=>({height:50,width:50,alignItems:"center",justifyContent:"center",
            backgroundColor:colors.card,borderRadius:16,borderWidth:1,borderColor:colors.border,
            opacity:pressed?.72:1})}>
          <Ionicons name="notifications-outline" color={colors.ink} size={22}/>
          {unreadCount>0?<View pointerEvents="none" style={{position:"absolute",top:6,right:6,
            minWidth:15,height:15,borderRadius:8,backgroundColor:colors.brand,
            alignItems:"center",justifyContent:"center",borderWidth:2,borderColor:colors.card}}/>:null}
        </Pressable>
      </View>

      <Eyebrow>YOUR CITY, YOUR PEOPLE</Eyebrow>
      <Text style={{fontSize:34,fontWeight:"800",letterSpacing:-1.35,
        color:colors.ink,lineHeight:39,marginBottom:10}}>Who's out nearby?</Text>
      <Text style={{fontSize:14,color:colors.muted,lineHeight:22,marginBottom:layout.sectionGap}}>
        Find good company and make plans to meet somewhere public.
      </Text>

      {verification&&!verification.verified?<Pressable
        accessibilityRole="button" onPress={()=>router.push("/(tabs)/profile")}
        style={{backgroundColor:colors.brandPale,borderRadius:19,borderWidth:1,
          borderColor:"#E7DDFB",padding:layout.cardPadding,flexDirection:"row",gap:space.md,marginBottom:layout.sectionGap,
          alignItems:"center"}}>
        <View style={{height:41,width:41,alignItems:"center",justifyContent:"center",
          borderRadius:13,backgroundColor:colors.card}}>
          <Ionicons name="shield-checkmark-outline" color={colors.brand} size={21}/>
        </View>
        <View style={{flex:1}}>
          <Text style={{fontSize:13,fontWeight:"800",color:colors.ink}}>Verify your age to join in</Text>
          <Text style={{fontSize:12,color:colors.muted,marginTop:3,lineHeight:18}}>
            Browse now. Verify in Profile before hosting or joining.
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.brand}/>
      </Pressable>:null}

      <SectionHeading title="Explore meetups" caption={viewer?"Closest located meetups first":"Choose what you're in the mood for"}/>
      <View style={{flexDirection:"row",alignItems:"center",gap:space.xs,marginBottom:space.md}}>
        <Ionicons name="location-outline" size={15} color={colors.brand}/>
        <Text style={{fontSize:12,color:colors.muted,lineHeight:18,flex:1}}>{locationMessage||"Finding nearby meetups…"}</Text>
      </View>
      <ScrollView scrollsChildToFocus={false} removeClippedSubviews={false} keyboardShouldPersistTaps="handled" horizontal showsHorizontalScrollIndicator={false}
        style={{marginBottom:space.lg}} contentContainerStyle={{gap:layout.chipGap,paddingRight:space.xs,paddingBottom:space.xs}}>
        <Pill selected={!category} onPress={()=>setCategory(undefined)}>All drinks</Pill>
        {CATEGORIES.map(c=><Pill key={c} selected={category===c} onPress={()=>setCategory(c)}>{c}</Pill>)}
      </ScrollView>
      {busy&&sessions.length===0?<View style={{alignItems:"center",paddingVertical:26}}>
        <ActivityIndicator color={colors.brand}/>
        <Text style={{color:colors.muted,fontSize:12,marginTop:12}}>Finding meetups…</Text>
      </View>:null}
      {error?<MessageBox text={error}/>:null}
      {!busy&&!error&&sessions.length===0?<EmptyState
        title="It's quiet here — for now"
        description="No drink meetups match this filter yet. Try another drink category or check back later."
        icon="wine-outline"
        action="See all drinks"
        onPress={()=>setCategory(undefined)}/>:null}
      {sessions.length>0?<Text style={{fontSize:11,color:colors.subtle,
        marginBottom:12}}>{sessions.length} meetups available</Text>:null}
      {sessions.map(s=><SessionCard key={s.id} session={s}
        onPress={()=>router.push({pathname:"/session/[id]",params:{id:s.id}})}/>)}
      <View style={{marginTop:24,flexDirection:"row",alignItems:"flex-start",gap:8,
        paddingHorizontal:3}}>
        <Ionicons name="lock-closed-outline" color={colors.subtle} size={14}/>
        <Text style={{color:colors.subtle,fontSize:11,lineHeight:18,flex:1}}>
          We show general areas and approximate distances. Meeting places are shared privately by hosts. 18+.
        </Text>
      </View>
    </ScrollView>
  </Screen>;
}
