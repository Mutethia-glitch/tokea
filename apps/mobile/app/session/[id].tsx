import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, ImageBackground, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { EmptyState, GateCard, Heading, Screen } from "@/ui";
import { colors } from "@/theme";
import { displayCopy } from "@/display-copy";
import { Action, MessageBox, Pill } from "@/native-cards";
import { getDrinkBanner } from "@/drink-photos";
import { listRequests, loadSession, requestToJoin, type NativeRequest, type NativeSession } from "@/sessions";
import { getVerificationStatus } from "@/verification";

export default function SessionDetailsScreen(){
  const {id}=useLocalSearchParams<{id:string}>();
  const [session,setSession]=useState<NativeSession|null>(null);
  const [existing,setExisting]=useState<NativeRequest|null>(null);
  const [isHost,setIsHost]=useState(false);
  const [verified,setVerified]=useState(false);
  const [error,setError]=useState<string|null>(null);
  const [busy,setBusy]=useState(true);
  const [sending,setSending]=useState(false);
  const [partySize,setPartySize]=useState(1);
  const [intro,setIntro]=useState("");
  const load=useCallback(async()=>{
    if(!id)return;
    setBusy(true);setError(null);
    try{
      const [s,status]=await Promise.all([loadSession(id),getVerificationStatus()]);
      setSession(s);setVerified(status.verified);
      if(status.verified){
        const r=await listRequests();
        const sent=r.sent.find(x=>x.sessionId===id&&(x.status==="pending"||x.status==="accepted"));
        setExisting(sent??null);
      }else setExisting(null);
      setIsHost(s.isHost);
    }catch(e){setError(e instanceof Error?e.message:"Unable to load meetup.");}
    finally{setBusy(false);}
  },[id]);
  useFocusEffect(useCallback(()=>{void load();},[load]));
  async function join(){
    if(!id)return;
    setSending(true);
    try{
      await requestToJoin(id,partySize,intro.trim());
      Alert.alert("Request sent","The host will receive your request. You'll be notified when they decide.");
      await load();
    }catch(e){Alert.alert("Unable to request",e instanceof Error?e.message:"Try again.");}
    finally{setSending(false);}
  }

  return <Screen><ScrollView showsVerticalScrollIndicator={false}
    contentContainerStyle={{paddingBottom:65}}>
    <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={()=>router.back()}
      style={{width:47,height:47,borderRadius:15,backgroundColor:colors.card,
        borderWidth:1,borderColor:colors.border,alignItems:"center",justifyContent:"center",
        marginBottom:18}}>
      <Ionicons name="arrow-back" color={colors.ink} size={21}/>
    </Pressable>
    {busy?<ActivityIndicator color={colors.brand} style={{marginTop:20}}/>:null}
    {error?<MessageBox text={error}/>:null}
    {session?<>
      <ImageBackground source={{uri:getDrinkBanner(session.category)}}
        imageStyle={{resizeMode:"cover"}}
        style={{height:186,backgroundColor:colors.brandSoft,
          justifyContent:"flex-end",overflow:"hidden",borderRadius:24,marginBottom:22}}>
        <View style={{padding:19,backgroundColor:"rgba(31,22,52,.58)"}}>
          <Text style={{color:"#F4EAFF",fontSize:11,fontWeight:"800",
            letterSpacing:1.3,marginBottom:4}}>{displayCopy(session.category).toUpperCase()}</Text>
          <Text style={{color:"#FFFFFF",fontWeight:"800",fontSize:16}}>
            A drink, a conversation, good company.
          </Text>
        </View>
      </ImageBackground>
      <Heading title={session.title}
        subtitle={displayCopy(session.category)+" · "+displayCopy(session.neighbourhood)}/>
      <View style={{backgroundColor:colors.card,borderRadius:22,
        borderWidth:1,borderColor:colors.border,padding:21,marginBottom:20}}>
        <Text style={{color:colors.ink,fontSize:16,fontWeight:"800",marginBottom:18}}>
          The details
        </Text>
        {[
          {icon:"person-outline" as const,label:"Hosted by",value:displayCopy(session.hostName)},
          {icon:"calendar-outline" as const,label:"When",
            value:new Date(session.startsAt).toLocaleString("en-KE",
              {weekday:"short",month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})},
          {icon:"people-outline" as const,label:"Availability",
            value:session.seatsLeft+" of "+session.guestCapacity+" guest seats open"},
          {icon:"location-outline" as const,label:"Area",value:displayCopy(session.neighbourhood)},
        ].map(row=><View key={row.label} style={{flexDirection:"row",
          alignItems:"center",gap:12,marginBottom:14}}>
          <View style={{height:39,width:39,borderRadius:13,backgroundColor:colors.brandSoft,
            alignItems:"center",justifyContent:"center"}}>
            <Ionicons name={row.icon} color={colors.brand} size={19}/>
          </View>
          <View style={{flex:1}}>
            <Text style={{color:colors.subtle,fontSize:11,marginBottom:2}}>{row.label}</Text>
            <Text style={{color:colors.ink,fontSize:13,fontWeight:"700"}}>{row.value}</Text>
          </View>
        </View>)}
        <View style={{borderTopWidth:1,borderTopColor:colors.border,
          flexDirection:"row",alignItems:"flex-start",gap:9,paddingTop:15,marginTop:2}}>
          <Ionicons name="lock-closed-outline" color={colors.brand} size={17}/>
          <Text style={{color:colors.muted,fontSize:12,lineHeight:19,flex:1}}>
            Exact meeting points are shared privately after confirmation. Always meet at a safe public venue.
          </Text>
        </View>
      </View>
      {!verified?<GateCard title="Verify before you join"
        description="You can explore this meetup now. Hosting, joining and private chats unlock once your age has been approved."
        onPress={()=>router.push("/(tabs)/profile")}/>:
      existing?.status==="accepted"||isHost?<Action label="Open private chat"
        onPress={()=>router.push({pathname:"/chats/[id]",params:{id:session.id}})}/>:
      existing?.status==="pending"?<View style={{backgroundColor:colors.brandPale,borderRadius:18,
        padding:20,marginBottom:15}}>
        <Ionicons name="time-outline" size={23} color={colors.brand}/>
        <Text style={{fontWeight:"800",color:colors.ink,fontSize:16,marginTop:11}}>
          Request pending
        </Text>
        <Text style={{color:colors.muted,fontSize:13,lineHeight:21,marginTop:6}}>
          Your host will get an in-app notification and you'll hear back here when they respond.
        </Text>
      </View>:
      session.seatsLeft===0?<EmptyState title="This meetup is full"
        description="There are no open guest seats for this session. Check Discover for another great plan."
        icon="people-outline" action="Back to Discover" onPress={()=>router.navigate("/(tabs)")}/>:
      <View style={{backgroundColor:colors.card,borderRadius:22,borderColor:colors.border,
        borderWidth:1,padding:21}}>
        <Text style={{fontWeight:"800",fontSize:18,color:colors.ink,marginBottom:16}}>
          Ask to join
        </Text>
        <Text style={{color:colors.ink,fontWeight:"700",fontSize:13,marginBottom:10}}>
          How many people are coming?
        </Text>
        <View style={{flexDirection:"row",flexWrap:"wrap",rowGap:8,marginBottom:23}}>
          {[1,2,3,4].filter(n=>n<=session.seatsLeft).map(n=>
            <Pill key={n} selected={partySize===n}
              onPress={()=>setPartySize(n)}>{String(n)}</Pill>)}
        </View>
        <Text style={{color:colors.ink,fontWeight:"700",fontSize:13,marginBottom:10}}>
          Say hello (optional)
        </Text>
        <TextInput accessibilityLabel="Introduction" value={intro} onChangeText={setIntro}
          maxLength={300} multiline placeholder="Hi! I'd love to join your meetup."
          placeholderTextColor={colors.subtle} style={{minHeight:107,borderWidth:1,
            borderColor:colors.borderStrong,borderRadius:14,color:colors.ink,
            padding:14,backgroundColor:colors.card,marginBottom:19,textAlignVertical:"top"}}/>
        <Action label={sending?"Sending…":"Request to join"} disabled={sending||partySize>session.seatsLeft}
          onPress={()=>void join()}/>
      </View>}
    </>:null}
  </ScrollView></Screen>;
}
