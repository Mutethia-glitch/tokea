import { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router, useFocusEffect } from "expo-router";
import { EmptyState, Eyebrow, Screen, SectionHeading } from "@/ui";
import { colors } from "@/theme";
import { TokeaLogo } from "@/branding";
import { Pill, SessionCard, MessageBox } from "@/native-cards";
import { CATEGORIES, listSessions, type Category, type NativeSession, type AreaPoint } from "@/sessions";
import { fetchInbox, getAccessToken } from "@/api";
import { getVerificationStatus, type VerificationStatus } from "@/verification";
import { syncPhoneNotificationPermissions } from "@/push";
import { currentArea } from "@/device-location";

export default function DiscoverScreen(){
  const [category,setCategory]=useState<Category|undefined>(undefined);
  const [sessions,setSessions]=useState<NativeSession[]>([]);
  const [busy,setBusy]=useState(true);
  const [error,setError]=useState<string|null>(null);
  const [verification,setVerification]=useState<VerificationStatus|null>(null);
  const [signedIn,setSignedIn]=useState<boolean|null>(null);
  const [unreadCount,setUnreadCount]=useState(0);
  const [viewer,setViewer]=useState<AreaPoint|undefined>();
  const [locationBusy,setLocationBusy]=useState(false);
  const [locationMessage,setLocationMessage]=useState("");
  async function enableNearby(){
    setLocationBusy(true);setLocationMessage("");
    try{setViewer(await currentArea());}
    catch(e){setViewer(undefined);setLocationMessage(e instanceof Error?e.message:"Location unavailable. Browse all meetups instead.");}
    finally{setLocationBusy(false);}
  }

  const refresh=useCallback(async()=>{
    setBusy(true);setError(null);
    try { setSessions((await listSessions(category,viewer)).sessions); }
    catch(e){setSessions([]);setError(e instanceof Error?e.message:"Unable to load sessions.");}
    finally{setBusy(false);}
  },[category,viewer]);

  useFocusEffect(useCallback(()=>{
    let active=true;
    void getAccessToken().then(t=>{
      if(!active)return;
      if(!t){setSignedIn(false);router.replace("/welcome");return;}
      setSignedIn(true);
      void syncPhoneNotificationPermissions();
      void refresh();
      void fetchInbox().then(items=>{
        if(active)setUnreadCount(items.filter(item=>item.readAt===null).length);
      }).catch(()=>{});
      void getVerificationStatus().then(s=>{if(active)setVerification(s);})
        .catch(()=>{if(active)setVerification(null);});
    }).catch(()=>{if(active){setSignedIn(false);router.replace("/welcome");}});
    return ()=>{active=false;};
  },[refresh]));

  if(signedIn!==true)return <Screen><ActivityIndicator color={colors.brand} style={{marginTop:32}}/></Screen>;
  const host=()=>router.push(verification?.verified?"/host":"/verification");

  return <Screen>
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom:55}}>
      <View style={{flexDirection:"row",alignItems:"center",justifyContent:"space-between",
        paddingTop:2,marginBottom:28}}>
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
      <Text style={{fontSize:14,color:colors.muted,lineHeight:22,marginBottom:23}}>
        Find good company and make plans to meet somewhere public.
      </Text>

      <View style={{backgroundColor:colors.night,borderRadius:27,overflow:"hidden",
        paddingHorizontal:25,paddingVertical:25,marginBottom:21,minHeight:180}}>
        <View pointerEvents="none" style={{position:"absolute",right:-65,top:-76,
          width:242,height:242,borderRadius:121,backgroundColor:colors.night2}}/>
        <View pointerEvents="none" style={{position:"absolute",right:-15,bottom:-105,
          width:190,height:190,borderRadius:95,borderWidth:35,borderColor:"rgba(255,255,255,.065)"}}/>
        <View style={{flexDirection:"row",alignItems:"center",gap:7,marginBottom:10}}>
          <Ionicons name="sparkles-outline" color="#CEB8FF" size={15}/>
          <Text style={{fontSize:10,fontWeight:"800",letterSpacing:1.4,color:"#C7B3F8"}}>MAKE THE FIRST MOVE</Text>
        </View>
        <Text style={{color:"#FFFFFF",fontSize:23,fontWeight:"800",
          letterSpacing:-.7,maxWidth:245,lineHeight:29}}>Good company starts here.</Text>
        <Text style={{color:"#D6C9EC",fontSize:12,lineHeight:19,marginTop:9,maxWidth:245}}>
          Pick a drink, choose a neighbourhood, bring people together.
        </Text>
        <Pressable accessibilityRole="button" onPress={host}
          style={({pressed})=>({flexDirection:"row",alignItems:"center",
            alignSelf:"flex-start",marginTop:20,gap:8,paddingHorizontal:17,
            minHeight:43,borderRadius:14,backgroundColor:"#FFFFFF",opacity:pressed?.85:1})}>
          <Ionicons name="add-circle-outline" color={colors.brand} size={19}/>
          <Text style={{color:colors.ink,fontWeight:"800",fontSize:13}}>Host a drink</Text>
          <Ionicons name="arrow-forward" color={colors.ink} size={15}/>
        </Pressable>
      </View>

      {verification&&!verification.verified?<Pressable
        accessibilityRole="button" onPress={()=>router.push("/(tabs)/profile")}
        style={{backgroundColor:colors.brandPale,borderRadius:19,borderWidth:1,
          borderColor:"#E7DDFB",padding:16,flexDirection:"row",gap:12,marginBottom:25,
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
      <View style={{gap:6,marginBottom:14}}>
        <View style={{flexDirection:"row",flexWrap:"wrap",gap:8}}>
          <Pill selected={!!viewer} onPress={()=>{if(!locationBusy)void enableNearby();}}>{locationBusy?"Finding location…":viewer?"Refresh nearby":"Use my location"}</Pill>
          {viewer?<Pill selected={false} onPress={()=>{if(!locationBusy){setViewer(undefined);setLocationMessage("");}}}>Browse without location</Pill>:null}
        </View>
        <Text style={{fontSize:11,color:colors.muted,lineHeight:17}}>{locationMessage||(viewer?"Approximate straight-line distances to meetup areas. Unlocated posts appear last.":"Optional: use your location to sort meetups by distance. No background tracking.")}</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        contentContainerStyle={{paddingRight:12,paddingBottom:3,marginBottom:20}}>
        <Pill selected={!category} onPress={()=>setCategory(undefined)}>All drinks</Pill>
        {CATEGORIES.map(c=><Pill key={c} selected={category===c} onPress={()=>setCategory(c)}>{c}</Pill>)}
      </ScrollView>
      {busy?<View style={{alignItems:"center",paddingVertical:26}}>
        <ActivityIndicator color={colors.brand}/>
        <Text style={{color:colors.muted,fontSize:12,marginTop:12}}>Finding meetups…</Text>
      </View>:null}
      {error?<MessageBox text={error}/>:null}
      {!busy&&!error&&sessions.length===0?<EmptyState
        title="It's quiet here — for now"
        description="No drink meetups match this filter yet. Check another category or start your own when your age is verified."
        icon="wine-outline"
        action="See all drinks"
        onPress={()=>setCategory(undefined)}/>:null}
      {!busy&&!error&&sessions.length>0?<Text style={{fontSize:11,color:colors.subtle,
        marginBottom:12}}>{sessions.length} meetups available</Text>:null}
      {sessions.map(s=><SessionCard key={s.id} session={s}
        onPress={()=>router.push({pathname:"/session/[id]",params:{id:s.id}})}/>)}
      <View style={{marginTop:24,flexDirection:"row",alignItems:"flex-start",gap:8,
        paddingHorizontal:3}}>
        <Ionicons name="lock-closed-outline" color={colors.subtle} size={14}/>
        <Text style={{color:colors.subtle,fontSize:11,lineHeight:18,flex:1}}>
          We show public place names and approximate distances only. Exact meeting details are shared privately. 18+.
        </Text>
      </View>
    </ScrollView>
  </Screen>;
}
