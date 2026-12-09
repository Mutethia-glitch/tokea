import { useCallback, useEffect, useRef, useState, type ComponentRef } from "react";
import { ActivityIndicator, Alert, FlatList, Keyboard, KeyboardAvoidingView, Linking, Platform, Pressable, Text, TextInput, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { EmptyState } from "@/ui";
import { MessageBox } from "@/native-cards";
import { colors, layout, space, fieldStyle } from "@/theme";
import { displayCopy } from "@/display-copy";
import { authGeneration, currentUserId } from "@/phone-login";
import { ApiRequestError } from "@/api";
import { currentMeetingPosition } from "@/device-location";
import { meetingMapsUrl, parseSelectedPlace } from "@/meeting-maps";
import { loadChat, shareMeetupLocation, sendMessage, type NativeMessage, type SharedMeetingPlace, type ChatLocationStatus, type ChatPage } from "@/sessions";

export default function SessionChat(){
  const {id}=useLocalSearchParams<{id:string}>();
  const [messages,setMessages]=useState<NativeMessage[]>([]);
  const [myId,setMyId]=useState<string|null>(null);
  const [input,setInput]=useState("");
  const [error,setError]=useState<string|null>(null);
  const [busy,setBusy]=useState(true);
  const [sending,setSending]=useState(false);
  const [canShare,setCanShare]=useState(false);
  const [isHost,setIsHost]=useState(false);
  const [chatOpen,setChatOpen]=useState(false);
  const [hasGuests,setHasGuests]=useState(false);
  const composer=useRef<ComponentRef<typeof TextInput>>(null);
  const autoFocused=useRef(false);
  const [locationStatus,setLocationStatus]=useState<ChatLocationStatus>("guest");
  const [sharedPlace,setSharedPlace]=useState<SharedMeetingPlace|null>(null);
  const [sharedMessageId,setSharedMessageId]=useState<string|null>(null);
  const [venueName,setVenueName]=useState("");
  const [choosingPlace,setChoosingPlace]=useState(false);
  const [olderBefore,setOlderBefore]=useState<string|null>(null);
  const [loadingOlder,setLoadingOlder]=useState(false);
  const olderLoaded=useRef(false);
  const epoch=useRef(0);
  const refreshSequence=useRef(0);
  const focused=useRef(false);
  const mutation=useRef(false);
  const accountEpoch=useRef(authGeneration());
  const accessDenied=(e:unknown)=>e instanceof ApiRequestError&&[401,403,404].includes(e.status);
  const merge=(first:NativeMessage[],second:NativeMessage[])=>Array.from(new Map([...first,...second].map(m=>[m.id,m])).values()).sort((a,b)=>a.createdAt.localeCompare(b.createdAt)||a.id.localeCompare(b.id));
  const applyLocation=useCallback((data:ChatPage)=>{
    setCanShare(data.canShareLocation===true);setIsHost(data.isHost===true);setChatOpen(data.chatOpen===true);setHasGuests(data.hasGuests===true);
    setLocationStatus(data.locationStatus??"guest");setSharedPlace(data.sharedLocation??null);setSharedMessageId(data.sharedMessageId??null);
  },[]);
  const clearChat=useCallback(()=>{
    setMessages([]);setCanShare(false);setIsHost(false);setChatOpen(false);setHasGuests(false);setSharedPlace(null);setSharedMessageId(null);
    setLocationStatus("guest");setOlderBefore(null);olderLoaded.current=false;
  },[]);
  const refresh=useCallback(async()=>{
    if(!id||!focused.current||mutation.current)return;
    const current=epoch.current,sequence=++refreshSequence.current;
    try{
      const data=await loadChat(id);
      if(current!==epoch.current||sequence!==refreshSequence.current||accountEpoch.current!==authGeneration())return;
      // Refresh existing message IDs with their current server projection.
      // Older pages remain available; never keep an expired location payload.
      setMessages(old=>olderLoaded.current?merge(old.map(m=>({...m,location:undefined})),data.messages):data.messages);
      if(!olderLoaded.current)setOlderBefore(data.olderBefore??null);
      applyLocation(data);setError(null);
    }catch(e){
      if(current===epoch.current&&sequence===refreshSequence.current){
        if(accessDenied(e)||accountEpoch.current!==authGeneration()){epoch.current++;setLoadingOlder(false);clearChat();}
        else {setCanShare(false);setSharedPlace(null);setSharedMessageId(null);}
        setBusy(false);setError(e instanceof Error?e.message:"Unable to open this chat.");
      }
    }finally{if(current===epoch.current&&sequence===refreshSequence.current)setBusy(false);}
  },[id,applyLocation,clearChat]);
  useFocusEffect(useCallback(()=>{
    epoch.current++;focused.current=true;accountEpoch.current=authGeneration();mutation.current=false;setSending(false);setInput("");setError(null);setMyId(null);autoFocused.current=false;clearChat();setVenueName("");setChoosingPlace(false);setLoadingOlder(false);setBusy(true);const current=epoch.current;void currentUserId().then(value=>{if(current===epoch.current)setMyId(value);}).catch(()=>{});void refresh();
    const interval=setInterval(()=>void refresh(),10_000);
    return()=>{focused.current=false;epoch.current++;clearInterval(interval);Keyboard.dismiss();};
  },[refresh,clearChat]));
  useEffect(()=>{
    if(!chatOpen||!focused.current||autoFocused.current)return;
    const timer=setTimeout(()=>{if(focused.current){autoFocused.current=true;composer.current?.focus();}},250);
    return()=>clearTimeout(timer);
  },[chatOpen,id]);
  async function loadOlder(){
    if(!id||!olderBefore||loadingOlder||!focused.current)return;
    const current=epoch.current;setLoadingOlder(true);
    try{
      const data=await loadChat(id,olderBefore);
      if(current!==epoch.current)return;
      olderLoaded.current=true;
      // The pinned place is independent of message pages. Only the latest
      // capability refresh should control access to it.
      setMessages(old=>merge(data.messages.map(m=>({...m,location:undefined})),old));
      setOlderBefore(data.olderBefore??null);
    }catch(e){
      if(current===epoch.current){if(accessDenied(e)||accountEpoch.current!==authGeneration()){epoch.current++;clearChat();}else{setCanShare(false);setSharedPlace(null);setSharedMessageId(null);}setLoadingOlder(false);setBusy(false);setError(e instanceof Error?e.message:"Unable to load earlier messages.");}
    }finally{if(current===epoch.current)setLoadingOlder(false);}
  }
  async function submit(){
    if(!id||!chatOpen||mutation.current||!input.trim()||error)return;
    const current=epoch.current;mutation.current=true;refreshSequence.current++;setSending(true);
    try{const sent=await sendMessage(id,input.trim());if(current===epoch.current&&accountEpoch.current===authGeneration()){setMessages(old=>merge(old,[sent]));setInput("");}}
    catch(e){if(current===epoch.current){if(accessDenied(e)||accountEpoch.current!==authGeneration())clearChat();setError(e instanceof Error?e.message:"Unable to send message.");}}
    finally{if(current===epoch.current){mutation.current=false;setSending(false);void refresh();}}
  }
  function openPin(place:SharedMeetingPlace){
    void Linking.openURL(meetingMapsUrl(place)).catch(()=>Alert.alert("Unable to open Google Maps","Ask your host for directions in this chat."));
  }
  async function shareChoice(mode:"current"|"selected"|"saved"){
    if(!id||!isHost||!canShare||mutation.current||error)return;
    const selected=mode==="selected"?parseSelectedPlace(venueName):undefined;
    if(mode==="selected"&&!selected){Alert.alert("Choose a valid place","Paste a full Google Maps place link (not a short link), or type the venue and neighbourhood.");return;}
    const current=epoch.current;
    const valid=()=>current===epoch.current&&focused.current&&accountEpoch.current===authGeneration();
    mutation.current=true;refreshSequence.current++;setSending(true);
    try{
      const place=mode==="current"?{name:"Current location",...await currentMeetingPosition()}:selected??undefined;
      if(!valid())return;
      await shareMeetupLocation(id,place);
      if(valid()){setVenueName("");setChoosingPlace(false);}
    }catch(e){if(valid()){if(accessDenied(e))clearChat();Alert.alert("Unable to send location",e instanceof Error?e.message:"Try again.");}}
    finally{if(current===epoch.current){mutation.current=false;setSending(false);void refresh();}}
  }
  function confirmShare(){
    if(!id||!isHost||!canShare||mutation.current||error)return;
    Keyboard.dismiss();
    setChoosingPlace(true);
  }
  function confirmCurrent(){
    const current=epoch.current;
    Alert.alert("Share your current position?","Only approved guests can see this GPS pin until the meetup ends. This is a one-time position, not continuous tracking.",[
      {text:"Cancel",style:"cancel"},{text:"Share position",onPress:()=>{if(current===epoch.current)void shareChoice("current");}}
    ]);
  }
  return <KeyboardAvoidingView style={{flex:1,backgroundColor:colors.background}}
    behavior={Platform.OS==="ios"?"padding":undefined}>
    <View style={{width:"100%",maxWidth:layout.maxWidth,alignSelf:"center",flex:1,
      paddingHorizontal:layout.contentPadding}}>
      <View style={{flexDirection:"row",alignItems:"center",gap:13,
        paddingTop:layout.contentTop,paddingBottom:space.lg,borderBottomColor:colors.border,borderBottomWidth:1}}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back to chats"
          onPress={()=>router.back()} style={{height:42,width:42,
            borderRadius:14,backgroundColor:colors.card,borderWidth:1,borderColor:colors.border,
            justifyContent:"center",alignItems:"center"}}>
          <Ionicons name="arrow-back" size={20} color={colors.ink}/>
        </Pressable>
        <View style={{height:43,width:43,borderRadius:15,backgroundColor:colors.brandSoft,
          alignItems:"center",justifyContent:"center"}}>
          <Ionicons name="chatbubbles-outline" color={colors.brand} size={23}/>
        </View>
        <View style={{flex:1}}>
          <Text style={{fontSize:17,fontWeight:"800",color:colors.ink}}>Meetup chat</Text>
          <View style={{flexDirection:"row",alignItems:"center",gap:5,marginTop:2}}>
            <Ionicons name="lock-closed-outline" color={colors.success} size={12}/>
            <Text style={{color:colors.muted,fontSize:11}}>Confirmed members only</Text>
          </View>
        </View>
      </View>
      {busy?<ActivityIndicator color={colors.brand} style={{marginTop:17}}/>:null}
      {error?<View style={{marginTop:12}}><MessageBox text={error}/><Pressable accessibilityRole="button" onPress={()=>void refresh()}><Text style={{color:colors.brand,padding:space.md}}>Retry chat</Text></Pressable></View>:null}
      {sharedPlace?<Pressable accessibilityRole="button" accessibilityLabel="Open shared meeting location" onPress={()=>openPin(sharedPlace)}
        style={{marginTop:space.md,padding:space.md,borderRadius:layout.controlRadius,backgroundColor:colors.brandPale,flexDirection:"row",alignItems:"center",gap:space.sm}}>
        <Ionicons name="location" color={colors.brand} size={23}/><View style={{flex:1,gap:space.xs}}><Text style={{color:colors.ink,fontWeight:"800"}}>{sharedPlace.name}</Text><Text style={{color:colors.muted,fontSize:12}}>{sharedPlace.areaLabel?sharedPlace.areaLabel+" · ":""}Open in Google Maps</Text></View><Ionicons name="open-outline" color={colors.brand} size={18}/>
      </Pressable>:null}
      {isHost&&locationStatus!=="closed"&&chatOpen?<View style={{gap:space.sm,marginBottom:space.sm}}>
      <Pressable accessibilityRole="button" disabled={sending||!!error||!canShare} onPress={confirmShare}
        style={{flexDirection:"row",alignItems:"center",justifyContent:"center",gap:space.sm,padding:space.md,minHeight:layout.tapHeight,backgroundColor:colors.brandSoft,borderRadius:layout.controlRadius,opacity:sending||!!error||!canShare?.6:1}}>
        <Ionicons name="location-outline" color={colors.brand} size={19}/><Text style={{color:colors.brand,fontWeight:"800"}}>{sending?"Sharing…":"Send location"}</Text>
      </Pressable>
      {choosingPlace?<View style={{gap:space.sm,padding:space.md,backgroundColor:colors.card,borderRadius:layout.controlRadius}}>
        <Text style={{fontWeight:"800",color:colors.ink}}>Share location</Text>
        <Pressable accessibilityRole="button" disabled={sending||!!error} onPress={confirmCurrent} style={{minHeight:layout.tapHeight,justifyContent:"center"}}><Text style={{color:colors.brand,fontWeight:"700"}}>Send current location</Text><Text style={{color:colors.muted,fontSize:12}}>One-time GPS pin</Text></Pressable>
        <Pressable accessibilityRole="button" disabled={sending||!!error} onPress={()=>void Linking.openURL("https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(venueName.trim()||"public meeting places in Kenya")).catch(()=>Alert.alert("Unable to open Google Maps"))} style={{minHeight:layout.tapHeight,justifyContent:"center"}}><Text style={{color:colors.brand,fontWeight:"700"}}>Choose on Google Maps</Text></Pressable>
        <Text style={{color:colors.muted,fontSize:12}}>In Maps, select a place and copy its full link, then return here and paste it. You can also type its name and neighbourhood.</Text>
        <TextInput accessibilityLabel="Meeting place to share" value={venueName} onChangeText={setVenueName} editable={!sending} maxLength={2000} placeholder="Full Maps link or Java House, Westlands" placeholderTextColor={colors.subtle} style={fieldStyle}/>
        <Pressable accessibilityRole="button" disabled={sending||!!error||!venueName.trim()} onPress={()=>void shareChoice("selected")} style={{minHeight:layout.tapHeight,justifyContent:"center"}}><Text style={{color:colors.brand,fontWeight:"700"}}>Send selected place</Text></Pressable>
        {locationStatus==="ready"?<Pressable accessibilityRole="button" disabled={sending||!!error} onPress={()=>void shareChoice("saved")} style={{minHeight:layout.tapHeight,justifyContent:"center"}}><Text style={{color:colors.brand,fontWeight:"700"}}>Send saved meeting place</Text></Pressable>:null}
        <Pressable accessibilityRole="button" disabled={sending} onPress={()=>setChoosingPlace(false)}><Text style={{color:colors.muted,padding:space.sm}}>Cancel</Text></Pressable>
      </View>:null}
      {!hasGuests?<Text style={{color:colors.muted,fontSize:12,textAlign:"center"}}>Only approved guests will see this location.</Text>:null}</View>:null}
      <FlatList scrollsChildToFocus={false} removeClippedSubviews={false} keyboardShouldPersistTaps="handled" data={messages} keyExtractor={item=>item.id}
        style={{flex:1}}
        maintainVisibleContentPosition={{minIndexForVisible:0}}
        ListHeaderComponent={olderBefore?<Pressable accessibilityRole="button" disabled={loadingOlder} onPress={()=>void loadOlder()} style={{minHeight:layout.tapHeight,alignItems:"center",justifyContent:"center"}}><Text style={{color:colors.brand,fontWeight:"700"}}>{loadingOlder?"Loading earlier messages…":"Load earlier messages"}</Text></Pressable>:undefined}
        contentContainerStyle={{paddingVertical:space.lg,gap:space.md,flexGrow:1}}
        ListEmptyComponent={!busy&&!error?<EmptyState icon="chatbubble-ellipses-outline"
          title="Say hello to your group"
          description="This is your space to make plans. Keep the conversation respectful and meet in public."/>:undefined}
        renderItem={({item})=>{
          const mine=!!myId&&item.authorId===myId;
          const location=item.id===sharedMessageId?sharedPlace:null; // latest authorized projection, even on an older page
          return <View style={{alignSelf:mine?"flex-end":"flex-start",
            maxWidth:"88%",paddingHorizontal:space.lg,paddingVertical:space.md,borderRadius:18,
            borderBottomRightRadius:mine?5:19,borderBottomLeftRadius:mine?19:5,
            backgroundColor:mine?colors.brand:colors.card,
            borderColor:mine?colors.brand:colors.border,borderWidth:1}}>
            {!mine?<Text style={{color:colors.brand,fontWeight:"800",fontSize:11}}>
              {displayCopy(item.authorName)}
            </Text>:null}
            {location?<Pressable accessibilityRole="button" accessibilityLabel="Open meeting location" onPress={()=>openPin(location)}
              style={{width:200,maxWidth:"100%",gap:space.sm,paddingVertical:space.xs}}>
              <View style={{flexDirection:"row",gap:7,alignItems:"center"}}><Ionicons name="location" size={22} color={mine?"#FFFFFF":colors.brand}/><Text style={{fontWeight:"800",color:mine?"#FFFFFF":colors.ink}}>Meeting location</Text></View>
              <Text style={{color:mine?"#FFFFFF":colors.ink,fontSize:15,lineHeight:22,fontWeight:"700"}}>{location.name}</Text>
              {location.areaLabel?<Text style={{color:mine?"#E5D7FF":colors.muted,fontSize:12}}>{location.areaLabel}</Text>:null}
              <Text style={{color:mine?"#E5D7FF":colors.brand,fontWeight:"700",fontSize:12}}>Open in Google Maps ›</Text>
            </Pressable>:<Text style={{color:mine?"#FFFFFF":colors.ink,marginTop:mine?0:6,
              fontSize:14,lineHeight:21}}>{displayCopy(item.text)}</Text>}
            <Text style={{fontSize:10,color:mine?"#E5D7FF":colors.subtle,marginTop:9,
              alignSelf:"flex-end"}}>
              {new Date(item.createdAt).toLocaleTimeString("en-KE",
                {hour:"numeric",minute:"2-digit"})}
            </Text>
          </View>;
        }}/>
      {chatOpen?<View style={{flexDirection:"row",alignItems:"center",gap:9,
        paddingVertical:space.md,borderTopColor:colors.border,borderTopWidth:1}}>
        <TextInput ref={composer} accessibilityLabel="Message" showSoftInputOnFocus={true} editable={chatOpen} value={input} onChangeText={setInput}
          placeholder="Write a message…" placeholderTextColor={colors.subtle}
          maxLength={500} multiline
          style={[fieldStyle,{flex:1,maxHeight:112,fontSize:14}]}/>
        <Pressable accessibilityRole="button" accessibilityLabel="Send message"
          onPress={()=>void submit()} disabled={!chatOpen||sending||!input.trim()||!!error}
          style={{width:layout.controlHeight,height:layout.controlHeight,borderRadius:layout.controlRadius,backgroundColor:colors.brand,
            alignItems:"center",justifyContent:"center",
            opacity:sending||!input.trim()||!!error?.45:1}}>
          <Ionicons name="send" size={20} color="#FFFFFF"/>
        </Pressable>
      </View>:!busy&&!error?<Text style={{color:colors.muted,textAlign:"center",padding:space.lg}}>This chat is closed. History is read-only.</Text>:null}
    </View>
  </KeyboardAvoidingView>;
}
