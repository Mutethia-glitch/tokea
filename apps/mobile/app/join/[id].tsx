import { useCallback, useRef, useState } from "react";
import { ActivityIndicator, Image, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { lovableColors as c, useLovableFonts } from "@/lovable-design";
import { PremiumButton } from "@/premium-button";
import { PersonAvatar } from "@/person-avatar";
import { GateCard, EmptyState } from "@/ui";
import { MessageBox, Pill } from "@/native-cards";
import { getDrinkBanner } from "@/drink-photos";
import { useMeetupBanner } from "@/meetup-banner";
import { displayCopy } from "@/display-copy";
import { authGeneration } from "@/phone-login";
import { getVerificationStatus } from "@/verification";
import { loadPublicProfile } from "@/profile-photo";
import { listRequests, loadSession, requestToJoin, type NativeSession } from "@/sessions";
import { meetupTimeLabel } from "@/meetup-time";

const NOTE_LIMIT=240;
/** Lovable's separate request form and success screen, backed by real authenticated data. */
export default function JoinRequestScreen(){
  const {id}=useLocalSearchParams<{id:string}>();
  const fonts=useLovableFonts();
  const [session,setSession]=useState<NativeSession|null>(null);
  const [verified,setVerified]=useState(false);
  const [name,setName]=useState("");
  const [note,setNote]=useState("Hi! I’d love to join. This sounds like a lovely, relaxed plan.");
  const [partySize,setPartySize]=useState(1);
  const [busy,setBusy]=useState(true);
  const [sending,setSending]=useState(false);
  const [error,setError]=useState<string|null>(null);
  const [submitted,setSubmitted]=useState<"pending"|"accepted"|null>(null);
  const sequence=useRef(0),inFlight=useRef(false),account=useRef(authGeneration());
  const banner=useMeetupBanner(session,session?getDrinkBanner(session.category):"");
  const load=useCallback(async()=>{
    const current=++sequence.current;
    account.current=authGeneration();setBusy(true);setError(null);setSession(null);setVerified(false);setSubmitted(null);
    try{
      if(typeof id!=="string")throw Error("Meetup not found.");
      const [s,status,profile]=await Promise.all([loadSession(id),getVerificationStatus(),loadPublicProfile()]);
      const requests=status.verified?await listRequests():null;
      if(current!==sequence.current||account.current!==authGeneration())return;
      setSession(s);setName(profile.displayName);setVerified(status.verified);
      const existing=requests?.sent.find(r=>r.sessionId===id&&(r.status==="pending"||r.status==="accepted"));
      setSubmitted(existing?.status==="accepted"?"accepted":existing?.status==="pending"?"pending":null);
      setPartySize(n=>Math.min(n,Math.max(1,s.seatsLeft)));
    }catch(e){if(current===sequence.current&&account.current===authGeneration())setError(e instanceof Error?e.message:"Unable to load this meetup.");}
    finally{if(current===sequence.current)setBusy(false);}
  },[id]);
  useFocusEffect(useCallback(()=>{void load();return()=>{sequence.current++;};},[load]));
  async function submit(){
    if(!session||!verified||session.isHost||submitted||inFlight.current||busy||error||partySize>session.seatsLeft||account.current!==authGeneration())return;
    const current=sequence.current,generation=authGeneration();
    inFlight.current=true;setSending(true);
    try{
      await requestToJoin(session.id,partySize,note.trim());
      if(current===sequence.current&&generation===authGeneration())setSubmitted("pending");
    }catch(e){
      if(current===sequence.current&&generation===authGeneration())setError(e instanceof Error?e.message:"Unable to send request. Please try again.");
    }finally{inFlight.current=false;setSending(false);}
  }
  const back=()=>router.canGoBack()?router.back():router.replace("/(tabs)");
  const textBase={fontFamily:fonts.body,color:c.ink};
  return <SafeAreaView edges={["top","bottom"]} style={{flex:1,backgroundColor:"#F8F7FB"}}>
    <View style={{flex:1,width:"100%",maxWidth:490,alignSelf:"center"}}>
      <View style={{minHeight:68,paddingHorizontal:16,flexDirection:"row",alignItems:"center",gap:8,borderBottomWidth:1,borderColor:c.border}}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back to session details" onPress={back}
          style={{width:44,height:44,borderRadius:22,alignItems:"center",justifyContent:"center"}}>
          <Ionicons name="arrow-back" size={20} color={c.ink}/>
        </Pressable>
        <Text accessibilityRole="header" style={{...textBase,fontSize:16,fontWeight:"800",flexShrink:1}}>Request to join</Text>
      </View>
      <ScrollView scrollsChildToFocus={false} removeClippedSubviews={false} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{paddingHorizontal:20,paddingTop:20,paddingBottom:32}}>
        {busy?<ActivityIndicator color={c.primary}/>:null}
        {error?<View style={{gap:12,marginBottom:16}}><MessageBox text={error}/><PremiumButton compact secondary label="Refresh" onPress={()=>void load()}/></View>:null}
        {!busy&&session&&!verified?<GateCard title="Verify before you join" description="Only age-approved members can request to join. You can keep browsing while your age is reviewed." onPress={()=>router.push("/(tabs)/profile")}/>:null}
        {!busy&&session&&verified&&session.isHost?<EmptyState icon="people-outline" title="This is your meetup" description="Manage requests from your guests." action="View requests" onPress={()=>router.replace("/(tabs)/requests")}/>:null}
        {!busy&&session&&verified&&!session.isHost&&submitted?<View style={{alignItems:"center",paddingHorizontal:8,paddingTop:36,gap:16}}>
          <View style={{width:96,height:96,borderRadius:32,backgroundColor:"#EAF8F1",alignItems:"center",justifyContent:"center"}}>
            <Ionicons name="checkmark-circle-outline" size={44} color="#208460"/>
          </View>
          <Text style={{...textBase,fontSize:11,letterSpacing:1.8,color:"#208460",fontWeight:"800"}}>{submitted==="accepted"?"REQUEST ACCEPTED":"REQUEST SENT"}</Text>
          <Text style={{fontFamily:fonts.display,color:c.ink,fontSize:42,textAlign:"center"}}>{submitted==="accepted"?"You're in!":"Now it’s over to "+displayCopy(session.hostName)+"."}</Text>
          <Text style={{...textBase,fontSize:13,lineHeight:24,color:c.muted,textAlign:"center"}}>{submitted==="accepted"?"Your host accepted. You can now open your private chat.":"A chat opens only if the host accepts. We’ll notify you when they decide."}</Text>
          <View style={{alignSelf:"stretch",gap:8,marginTop:8}}>
            <PremiumButton label={submitted==="accepted"?"Open private chat":"View sent requests"} large onPress={()=>submitted==="accepted"?router.replace({pathname:"/chats/[id]",params:{id:session.id}}):router.replace({pathname:"/(tabs)/requests",params:{tab:"sent"}})}/>
            <Pressable accessibilityRole="button" onPress={()=>router.replace("/(tabs)")} style={{minHeight:44,justifyContent:"center",alignItems:"center"}}>
              <Text style={{...textBase,fontSize:13,fontWeight:"800",color:c.primary}}>Keep discovering</Text>
            </Pressable>
          </View>
        </View>:null}
        {!busy&&session&&verified&&!session.isHost&&!submitted&&session.seatsLeft===0?<EmptyState icon="people-outline" title="This meetup is full" description="There are no open seats." action="Back to Discover" onPress={()=>router.replace("/(tabs)")}/>:null}
        {!busy&&session&&verified&&!session.isHost&&!submitted&&session.seatsLeft>0?<View style={{gap:16}}>
          <View style={{flexDirection:"row",gap:12,borderRadius:22,borderWidth:1,borderColor:c.border,backgroundColor:c.card,padding:16}}>
            <Image source={{uri:banner.uri}} onError={banner.onError} resizeMode={banner.resizeMode} style={{width:80,height:80,borderRadius:16,backgroundColor:c.lilac}}/>
            <View style={{flex:1,justifyContent:"center",gap:4}}>
              <Text style={{...textBase,fontSize:10,fontWeight:"800",letterSpacing:.7,color:c.primary}}>{(session.category+" · "+session.neighbourhood).toUpperCase()}</Text>
              <Text style={{...textBase,fontSize:13,lineHeight:20,fontWeight:"800"}} numberOfLines={2}>{displayCopy(session.title)}</Text>
              <Text style={{...textBase,fontSize:11,color:c.muted}}>{meetupTimeLabel(session.startsAt)}</Text>
            </View>
          </View>
          <View style={{flexDirection:"row",alignItems:"center",gap:12,marginTop:8}}>
            <PersonAvatar userId={session.hostId} name={session.hostName} hasPhoto={session.hostHasPhoto} photoVersion={session.hostPhotoVersion} size={44} cornerRadius={16}/>
            <View style={{flex:1,gap:4}}>
              <Text style={{...textBase,fontWeight:"800",fontSize:13}}>Introduce yourself to {displayCopy(session.hostName)}</Text>
              <Text style={{...textBase,fontSize:11,color:c.muted}}>A friendly note makes a good start.</Text>
            </View>
          </View>
          <View style={{gap:8}}>
            <Text style={{...textBase,fontSize:13,fontWeight:"800"}}>Your note <Text style={{color:c.muted,fontWeight:"500"}}>(optional)</Text></Text>
            <TextInput accessibilityLabel="Your note" value={note} editable={!sending} onChangeText={setNote} maxLength={NOTE_LIMIT} multiline
              style={{...textBase,fontSize:14,backgroundColor:c.card,borderWidth:1,borderColor:c.border,borderRadius:16,padding:14,minHeight:112,textAlignVertical:"top"}}/>
            <Text style={{...textBase,fontSize:10,color:c.muted,textAlign:"right"}}>{note.length}/{NOTE_LIMIT}</Text>
          </View>
          <View style={{gap:8}}>
            <Text style={{...textBase,fontSize:13,fontWeight:"800"}}>How many people are coming?</Text>
            <View style={{flexDirection:"row",flexWrap:"wrap",gap:8}}>
              {[1,2,3,4].filter(n=>n<=session.seatsLeft).map(n=><Pill key={n} selected={partySize===n} onPress={()=>{if(!sending)setPartySize(n);}}>{String(n)}</Pill>)}
            </View>
          </View>
          <View style={{backgroundColor:c.lilac,borderRadius:22,padding:16,gap:12}}>
            <View style={{flexDirection:"row",alignItems:"center",gap:8}}>
              <Ionicons name="shield-checkmark-outline" size={18} color={c.primary}/>
              <Text style={{...textBase,fontWeight:"800",fontSize:13}}>Good to know</Text>
            </View>
            {["Your profile name, "+displayCopy(name)+", will be included.","Chat unlocks only after "+displayCopy(session.hostName)+" accepts.","Meet in a public place—never a private address."].map(t=><Text key={t} style={{...textBase,color:c.muted,fontSize:12,lineHeight:20}}>• {t}</Text>)}
          </View>
          <PremiumButton label={sending?"Sending…":"Send request"} icon="send-outline" large shadow disabled={sending||!!error||partySize>session.seatsLeft} onPress={()=>void submit()}/>
          <View style={{flexDirection:"row",alignItems:"flex-start",justifyContent:"center",gap:5}}>
            <Ionicons name="information-circle-outline" size={14} color={c.muted}/>
            <Text style={{...textBase,fontSize:11,lineHeight:18,color:c.muted,textAlign:"center",flexShrink:1}}>Your request goes to the host. No reservation or payment is made.</Text>
          </View>
        </View>:null}
      </ScrollView>
    </View>
  </SafeAreaView>;
}
