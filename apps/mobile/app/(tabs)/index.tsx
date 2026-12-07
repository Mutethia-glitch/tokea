import { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { Heading, Screen } from "@/ui";
import { colors } from "@/theme";
import { TokeaLogo } from "@/branding";
import { Action, MessageBox, Pill, SessionCard } from "@/native-cards";
import { CATEGORIES, listSessions, type Category, type NativeSession } from "@/sessions";
import { fetchInbox, getAccessToken } from "@/api";
import { getVerificationStatus, type VerificationStatus } from "@/verification";
import { syncPhoneNotificationPermissions } from "@/push";

export default function DiscoverScreen() {
  const [category,setCategory]=useState<Category|undefined>(undefined);
  const [sessions,setSessions]=useState<NativeSession[]>([]);
  const [busy,setBusy]=useState(true);
  const [error,setError]=useState<string|null>(null);
  const [verification,setVerification]=useState<VerificationStatus|null>(null);
  const [signedIn,setSignedIn]=useState<boolean|null>(null);
  const [unreadCount,setUnreadCount]=useState(0);
  const refresh=useCallback(async()=>{
    setBusy(true);setError(null);
    try {setSessions((await listSessions(category)).sessions);}
    catch(e) {setSessions([]);setError(e instanceof Error?e.message:"Unable to load sessions.");}
    finally {setBusy(false);}
  },[category]);
  useFocusEffect(useCallback(()=>{
    let mounted=true;
    void getAccessToken().then(t=>{
      if(!mounted)return;
      if(!t){setSignedIn(false);router.replace("/welcome");return;}
      setSignedIn(true);
      // OS permission prompt is one-time; no in-profile enable switch.
      void syncPhoneNotificationPermissions();
      void refresh();
      void fetchInbox().then(items=>{
        if(mounted)setUnreadCount(items.filter(item=>item.readAt===null).length);
      }).catch(()=>{});
      void getVerificationStatus().then(s=>{if(mounted)setVerification(s);})
        .catch(()=>{if(mounted)setVerification(null);});
    }).catch(()=>{if(mounted){setSignedIn(false);router.replace("/welcome");}});
    return ()=>{mounted=false;};
  },[refresh]));
  if(signedIn!==true)return <Screen><ActivityIndicator color={colors.brand} style={{marginTop:32}}/></Screen>;

  return <Screen>
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom:48}}>
      <View style={{flexDirection:"row",alignItems:"center",justifyContent:"space-between",marginBottom:24,gap:12}}>
        <TokeaLogo size={27}/>
        <Pressable testID="tokea-notifications-button" onPress={()=>router.navigate("/notifications")}
          accessibilityRole="button"
          accessibilityLabel={unreadCount>0?`Notifications, ${unreadCount} unread`:"Open notifications"}
          hitSlop={12}
          android_ripple={{color:colors.border}}
          style={({pressed})=>({
            width:52,height:52,flexShrink:0,justifyContent:"center",alignItems:"center",
            borderColor:colors.border,borderWidth:1,borderRadius:26,backgroundColor:colors.card,
            opacity:pressed?0.72:1,
          })}>
          <Text style={{fontSize:23}}>🔔</Text>
          {unreadCount>0?<View pointerEvents="none" style={{
            position:"absolute",top:-5,right:-5,minWidth:21,height:21,borderRadius:11,
            backgroundColor:colors.brand,alignItems:"center",justifyContent:"center",paddingHorizontal:4,
          }}>
            <Text style={{color:"#FFFFFF",fontSize:11,fontWeight:"700"}}>{unreadCount>9?"9+":unreadCount}</Text>
          </View>:null}
        </Pressable>
      </View>
      <Heading title="Who's out nearby?" subtitle="Find your people. Share a drink at a public place." />
      <View style={{alignSelf:"flex-start",marginBottom:20}}>
        <Action label="＋  Host a drink"
          onPress={()=>router.push(!signedIn?"/sign-in":verification?.verified?"/host":"/verification")}/>
      </View>
      {!signedIn?<View style={{marginBottom:15}}>
        <MessageBox text="Welcome to Tokea! Sign in to see people hosting drinks and set up your profile."/>
        <Action label="Sign in with phone" onPress={()=>router.push("/sign-in")}/>
      </View>:null}
      {verification&&!verification.verified?<MessageBox text="Welcome to Tokea! Browse freely. To host or join a drink party, open Profile and tap Verify my age."/>:null}
      <Text style={{fontWeight:"600",color:colors.text,marginBottom:10,fontSize:13}}>Drinks</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginBottom:20}}>
        <Pill selected={!category} onPress={()=>setCategory(undefined)}>All</Pill>
        {CATEGORIES.map(c=><Pill key={c} selected={category===c} onPress={()=>setCategory(c)}>{c}</Pill>)}
      </ScrollView>
      {busy?<ActivityIndicator color={colors.brand} style={{marginTop:25}}/>:null}
      {error?<MessageBox text={error}/>:null}
      {!busy&&!error&&sessions.length===0?<MessageBox text="No sessions match this filter yet. You can create one."/>:null}
      {sessions.map(s=><SessionCard key={s.id} session={s} onPress={()=>router.push({pathname:"/session/[id]",params:{id:s.id}})}/>)}
      <Text style={{color:colors.muted,fontSize:12,lineHeight:19,marginTop:10}}>Approximate neighbourhoods only. Exact locations are not shown.</Text>
      <Text style={{color:colors.muted,fontSize:12,marginTop:10}}>For adults 18+ only</Text>
    </ScrollView>
  </Screen>;
}
