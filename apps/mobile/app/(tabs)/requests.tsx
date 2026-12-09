import { useCallback, useRef, useState } from "react";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { EmptyState, GateCard, Heading, Paper, Screen, SectionHeading } from "@/ui";
import { colors, layout, space } from "@/theme";
import { displayCopy } from "@/display-copy";
import { Action, MessageBox } from "@/native-cards";
import { cancelRequest, decideRequest, listRequests, type NativeRequest } from "@/sessions";
import { getVerificationStatus } from "@/verification";

export default function RequestsScreen(){
  const {tab:initialTab}=useLocalSearchParams<{tab?:string}>();
  const [tab,setTab]=useState<"incoming"|"sent">(initialTab==="sent"?"sent":"incoming");
  useFocusEffect(useCallback(()=>{if(initialTab==="sent")setTab("sent");},[initialTab]));
  const [incoming,setIncoming]=useState<NativeRequest[]>([]);
  const [sent,setSent]=useState<NativeRequest[]>([]);
  const [busy,setBusy]=useState(true);
  const [sending,setSending]=useState<string|null>(null);
  const [error,setError]=useState<string|null>(null);
  const [needsVerification,setNeedsVerification]=useState(false);

  const sequence=useRef(0);
  const load=useCallback(async()=>{
    const id=++sequence.current;setBusy(true);
    try {
      const status=await getVerificationStatus();
      if(id!==sequence.current)return;
      setNeedsVerification(!status.verified);
      if(!status.verified){setIncoming([]);setSent([]);setError(null);return;}
      const data=await listRequests();
      if(id===sequence.current){setIncoming(data.incoming);setSent(data.sent);setError(null);}
    }catch(e){if(id===sequence.current){setIncoming([]);setSent([]);setError(e instanceof Error?e.message:"Unable to load requests.");}}
    finally{if(id===sequence.current)setBusy(false);}
  },[]);
  useFocusEffect(useCallback(()=>{void load();const timer=setInterval(()=>void load(),10_000);return()=>{sequence.current++;clearInterval(timer);};},[load]));

  async function act(r:NativeRequest,action:"accepted"|"declined"|"cancelled"){
    if(sending)return;
    setSending(r.id);setError(null);
    try {
      if(action==="cancelled")await cancelRequest(r.id);
      else await decideRequest(r.sessionId,r.id,action);
      await load();
    }catch(e){setError(e instanceof Error?e.message:"Could not update this request.");}
    finally{setSending(null);}
  }
  const records=tab==="incoming"?incoming:sent;
  const statusColor=(status:NativeRequest["status"])=>status==="accepted"?colors.success:
    status==="declined"?colors.danger:status==="cancelled"?colors.muted:colors.warning;
  return <Screen><ScrollView scrollsChildToFocus={false} removeClippedSubviews={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{paddingBottom:layout.scrollBottom}}
    refreshControl={<RefreshControl refreshing={busy} onRefresh={()=>void load()} colors={[colors.brand]}/>} showsVerticalScrollIndicator={false}>
    <Heading title="Your requests" subtitle="Every connection starts with a simple hello."/>
    {needsVerification?<GateCard
      title="Unlock requests"
      description="Explore meetups freely while we check your age. After approval, you can request to join and manage invitations here."
      onPress={()=>router.push("/(tabs)/profile")}/>:null}
    {!needsVerification?<>
      <View style={{flexDirection:"row",backgroundColor:colors.surface,
        borderRadius:layout.controlRadius,padding:space.xs,gap:space.xs,marginBottom:layout.sectionGap}}>
        {(["incoming","sent"] as const).map(which=><Pressable key={which}
          accessibilityRole="button" accessibilityState={{selected:tab===which}}
          onPress={()=>setTab(which)}
          style={{flex:1,minHeight:layout.tapHeight,paddingVertical:space.sm,paddingHorizontal:space.sm,
            alignItems:"center",justifyContent:"center",borderRadius:10,
            backgroundColor:tab===which?colors.brand:"transparent"}}>
          <Text style={{fontWeight:"700",fontSize:14,color:tab===which?"#FFFFFF":colors.muted,textAlign:"center"}}>
            {which==="incoming"?"Incoming · "+incoming.length:"Sent · "+sent.length}
          </Text>
        </Pressable>)}
      </View>
      <SectionHeading title={tab==="incoming"?"Incoming join requests":"Your join requests"}
        caption={tab==="incoming"?"People hoping to join your plans":"Meetups you're interested in"}/>
      {busy&&records.length===0?<ActivityIndicator color={colors.brand} style={{marginTop:space.lg}}/>:null}
      {error?<MessageBox text={error}/>:null}
      {!busy&&!error&&records.length===0?<EmptyState
        icon={tab==="incoming"?"mail-open-outline":"paper-plane-outline"}
        title={tab==="incoming"?"Nothing to review yet":"No requests sent yet"}
        description={tab==="incoming"?
          "When someone asks to join a meetup you're hosting, their request will appear here.":
          "Discover a meetup that sounds like your kind of evening, then ask the host to join."}
        action={tab==="sent"?"Explore meetups":undefined}
        onPress={tab==="sent"?()=>router.navigate("/(tabs)"):undefined}/>:null}
      {records.map(r=><Paper key={r.id}>
        <View style={{flexDirection:"row",alignItems:"center",justifyContent:"space-between",
          gap:space.md,marginBottom:space.md}}>
          <View style={{backgroundColor:colors.brandSoft,borderRadius:30,
            paddingVertical:6,paddingHorizontal:10}}>
            <Text style={{fontSize:11,color:colors.brand,fontWeight:"700"}}>
              {displayCopy(r.category)}
            </Text>
          </View>
          <View style={{flexDirection:"row",alignItems:"center",gap:5}}>
            <View style={{width:7,height:7,borderRadius:4,backgroundColor:statusColor(r.status)}}/>
            <Text style={{fontSize:11,fontWeight:"700",textTransform:"capitalize",
              color:statusColor(r.status)}}>{r.status==="pending"&&!r.sessionOpen?"Unavailable":r.status}</Text>
          </View>
        </View>
        <Text style={{fontWeight:"800",fontSize:17,lineHeight:24,
          letterSpacing:-.25,color:colors.ink}}>{displayCopy(r.title)}</Text>
        <View style={{flexDirection:"row",alignItems:"center",gap:6,marginTop:space.md}}>
          <Ionicons name="location-outline" size={15} color={colors.brand}/>
          <Text style={{fontSize:12,color:colors.muted,flex:1}}>
            {displayCopy(r.neighbourhood)} · {r.partySize} {r.partySize===1?"guest":"guests"}
          </Text>
        </View>
        <Text style={{color:colors.text,marginTop:14,fontSize:13,fontWeight:"700"}}>
          {tab==="incoming"?displayCopy(r.applicantName)+" wants to join":
            "Hosted by "+displayCopy(r.hostName)}
        </Text>
        {r.intro?<Text style={{color:colors.muted,marginTop:6,
          fontSize:13,lineHeight:21}}>{displayCopy(r.intro)}</Text>:null}
        {r.status==="pending"&&tab==="incoming"?<View style={{marginTop:space.lg,
          flexDirection:"row",gap:space.sm}}>
          <View style={{flex:1}}><Action label="Accept" disabled={sending!==null||!r.canAccept}
            onPress={()=>void act(r,"accepted")}/></View>
          <View style={{flex:1}}><Action label="Decline" secondary disabled={sending!==null}
            onPress={()=>void act(r,"declined")}/></View>
        </View>:null}
        {r.status==="pending"&&tab==="incoming"&&!r.canAccept?<Text style={{color:colors.muted,fontSize:12,marginTop:space.sm}}>This request cannot currently be accepted.</Text>:null}
        {r.status==="pending"&&tab==="sent"?<View style={{marginTop:space.lg}}>
          <Action secondary label="Cancel request" disabled={sending!==null}
            onPress={()=>void act(r,"cancelled")}/>
        </View>:null}
        {r.status==="accepted"&&r.chatAvailable?<View style={{marginTop:space.lg}}>
          <Action label={tab==="incoming"?"Open chat · send location":"Open private chat"} onPress={()=>router.push({
            pathname:"/chats/[id]",params:{id:r.sessionId}})}/>
        </View>:null}
      </Paper>)}
    </>:null}
  </ScrollView></Screen>;
}
