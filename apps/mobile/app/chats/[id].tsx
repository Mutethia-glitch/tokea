import { useCallback, useEffect, useRef, useState, type ComponentRef } from "react";
import { ActivityIndicator, Alert, FlatList, StatusBar, Keyboard, KeyboardAvoidingView, Linking, Platform, Pressable, Text, TextInput, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { MessageBox } from "@/native-cards";
import { layout, space } from "@/theme";
import { SafeAreaView,useSafeAreaInsets } from "react-native-safe-area-context";
import { PersonAvatar } from "@/person-avatar";
import { chatDay,chatDateLabel,chatTimeLabel,startsMessageGroup } from "@/chat-timeline";
const dark={bg:"#1B1B20",panel:"#27272D",line:"#393940",text:"#F5F5F7",muted:"#A8A8B2",accent:"#B9A3FF"} as const;
import { displayCopy } from "@/display-copy";
import { authGeneration, currentUserId } from "@/phone-login";
import { ApiRequestError } from "@/api";
import { currentMeetingPosition } from "@/device-location";
import { meetingMapsUrl } from "@/meeting-maps";
import { loadChat, shareMeetupLocation, sendMessage, type NativeMessage, type SharedMeetingPlace, type ChatLocationStatus, type ChatPage } from "@/sessions";

export default function SessionChat(){
  const {id}=useLocalSearchParams<{id:string}>();
  const insets=useSafeAreaInsets();
  const [messages,setMessages]=useState<NativeMessage[]>([]);
  const [title,setTitle]=useState("Meetup chat");
  const list=useRef<FlatList<NativeMessage>>(null);
  const follow=useRef(true);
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
    setTitle(data.title??"Meetup chat");setCanShare(data.canShareLocation===true);setIsHost(data.isHost===true);setChatOpen(data.chatOpen===true);setHasGuests(data.hasGuests===true);
    setLocationStatus(data.locationStatus??"guest");setSharedPlace(data.sharedLocation??null);setSharedMessageId(data.sharedMessageId??null);
  },[]);
  const clearChat=useCallback(()=>{
    setTitle("Meetup chat");setMessages([]);setCanShare(false);setIsHost(false);setChatOpen(false);setHasGuests(false);setSharedPlace(null);setSharedMessageId(null);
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
    epoch.current++;follow.current=true;focused.current=true;accountEpoch.current=authGeneration();mutation.current=false;setSending(false);setInput("");setError(null);setMyId(null);autoFocused.current=false;clearChat();setLoadingOlder(false);setBusy(true);const current=epoch.current;void currentUserId().then(value=>{if(current===epoch.current)setMyId(value);}).catch(()=>{});void refresh();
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
    const current=epoch.current;follow.current=true;mutation.current=true;refreshSequence.current++;setSending(true);
    try{const sent=await sendMessage(id,input.trim());if(current===epoch.current&&accountEpoch.current===authGeneration()){setMessages(old=>merge(old,[sent]));setInput("");}}
    catch(e){if(current===epoch.current){if(accessDenied(e)||accountEpoch.current!==authGeneration())clearChat();setError(e instanceof Error?e.message:"Unable to send message.");}}
    finally{if(current===epoch.current){mutation.current=false;setSending(false);void refresh();}}
  }
  function openPin(place:SharedMeetingPlace){
    void Linking.openURL(meetingMapsUrl(place)).catch(()=>Alert.alert("Unable to open Google Maps","Ask your host for directions in this chat."));
  }
  async function shareCurrentLocation(){
    if(!id||!isHost||!canShare||mutation.current||error)return;
    const current=epoch.current;
    const valid=()=>current===epoch.current&&focused.current&&accountEpoch.current===authGeneration();
    mutation.current=true;refreshSequence.current++;setSending(true);
    try{
      const place={name:"Current location",...await currentMeetingPosition()};
      if(!valid())return;
      await shareMeetupLocation(id,place);
    }catch(e){if(valid()){if(accessDenied(e))clearChat();Alert.alert("Unable to send location",e instanceof Error?e.message:"Try again.");}}
    finally{if(current===epoch.current){mutation.current=false;setSending(false);void refresh();}}
  }
  function confirmShare(){
    if(!id||!isHost||!canShare||mutation.current||error)return;
    Keyboard.dismiss();
    const current=epoch.current;
    Alert.alert("Share your current location?","Only approved guests can see this GPS pin until the meetup ends. This is a one-time position, not continuous tracking.",[
      {text:"Cancel",style:"cancel"},{text:"Send location",onPress:()=>{if(current===epoch.current)void shareCurrentLocation();}}
    ]);
  }
  return <SafeAreaView edges={["top","bottom"]} style={{flex:1,backgroundColor:dark.bg}}>
    <StatusBar barStyle="light-content"/>
    {/* Android edge-to-edge can leave the window full-height under the IME. Explicit avoidance shrinks the timeline instead of covering the composer. */}
    <KeyboardAvoidingView style={{flex:1,minHeight:0}} behavior={Platform.OS==="android"?"height":"padding"} keyboardVerticalOffset={insets.top}>
    <View style={{width:"100%",maxWidth:layout.maxWidth,alignSelf:"center",flex:1,minHeight:0}}>
      <View style={{flexDirection:"row",alignItems:"center",gap:10,paddingHorizontal:12,paddingVertical:8,borderBottomColor:dark.line,borderBottomWidth:1}}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back to chats" onPress={()=>router.back()} style={{height:44,width:44,justifyContent:"center",alignItems:"center"}}>
          <Ionicons name="arrow-back" size={24} color={dark.muted}/>
        </Pressable>
        <View style={{height:40,width:40,borderRadius:20,backgroundColor:"#39304F",alignItems:"center",justifyContent:"center"}}>
          <Ionicons name="people-outline" color={dark.accent} size={21}/>
        </View>
        <View style={{flex:1,gap:2}}>
          <Text numberOfLines={1} style={{fontSize:16,fontWeight:"700",color:dark.text}}>{displayCopy(title)}</Text>
          <Text style={{color:dark.muted,fontSize:11}}>Confirmed members only</Text>
        </View>
        <Ionicons name="lock-closed-outline" size={17} color={dark.muted}/>
      </View>
      {busy?<ActivityIndicator color={dark.accent} style={{margin:12}}/>:null}
      {error?<View style={{margin:12}}><MessageBox text={error}/><Pressable accessibilityRole="button" onPress={()=>void refresh()}><Text style={{color:dark.accent,padding:space.md}}>Retry chat</Text></Pressable></View>:null}
      {sharedPlace?<Pressable accessibilityRole="button" accessibilityLabel="Open shared meeting location" onPress={()=>openPin(sharedPlace)}
        style={{margin:12,padding:12,borderRadius:12,backgroundColor:dark.panel,flexDirection:"row",alignItems:"center",gap:8}}>
        <Ionicons name="location" color={dark.accent} size={22}/><View style={{flex:1}}><Text style={{color:dark.text,fontWeight:"700"}}>{sharedPlace.name}</Text><Text style={{color:dark.muted,fontSize:12}}>Open in Google Maps</Text></View><Ionicons name="open-outline" color={dark.accent} size={18}/>
      </Pressable>:null}
      {isHost&&locationStatus!=="closed"&&chatOpen?<View style={{paddingHorizontal:12,paddingTop:4}}>
        <Pressable accessibilityRole="button" disabled={sending||!!error||!canShare} onPress={confirmShare}
          style={{alignSelf:"flex-start",flexDirection:"row",alignItems:"center",gap:7,paddingHorizontal:10,minHeight:44,opacity:sending||!!error||!canShare?.5:1}}>
          <Ionicons name="location-outline" color={dark.accent} size={18}/><Text style={{color:dark.accent,fontWeight:"700",fontSize:13}}>{sending?"Sharing…":"Send current location"}</Text>
        </Pressable>
        {!hasGuests?<Text style={{color:dark.muted,fontSize:11,paddingBottom:6}}>Only approved guests will see this location.</Text>:null}
      </View>:null}
      <FlatList ref={list} scrollsChildToFocus={false} removeClippedSubviews={false} keyboardShouldPersistTaps="handled" data={messages} keyExtractor={item=>item.id}
        style={{flex:1,minHeight:0}} maintainVisibleContentPosition={{minIndexForVisible:0}}
        onLayout={()=>{if(follow.current&&!loadingOlder)list.current?.scrollToEnd({animated:false});}}
        onScroll={event=>{const {contentOffset,contentSize,layoutMeasurement}=event.nativeEvent;follow.current=contentSize.height-layoutMeasurement.height-contentOffset.y<100;}}
        scrollEventThrottle={32}
        onContentSizeChange={()=>{if(follow.current&&!loadingOlder)list.current?.scrollToEnd({animated:false});}}
        ListHeaderComponent={olderBefore?<Pressable accessibilityRole="button" disabled={loadingOlder} onPress={()=>{follow.current=false;void loadOlder();}} style={{minHeight:44,alignItems:"center",justifyContent:"center"}}><Text style={{color:dark.accent,fontWeight:"700"}}>{loadingOlder?"Loading earlier messages…":"Load earlier messages"}</Text></Pressable>:undefined}
        contentContainerStyle={{paddingHorizontal:12,paddingVertical:14,flexGrow:1}}
        ListEmptyComponent={!busy&&!error?<View style={{alignItems:"center",padding:24,gap:8}}><Ionicons name="chatbubble-ellipses-outline" size={32} color={dark.accent}/><Text style={{color:dark.text,fontWeight:"700"}}>Say hello to your group</Text><Text style={{color:dark.muted,textAlign:"center"}}>Make plans and meet in public.</Text></View>:undefined}
        renderItem={({item,index})=>{
          const previous=messages[index-1],group=startsMessageGroup(previous,item);
          const newDay=!previous||chatDay(previous.createdAt)!==chatDay(item.createdAt);
          const mine=!!myId&&item.authorId===myId;
          const location=item.id===sharedMessageId?sharedPlace:null;
          return <View>
            {newDay?<View style={{flexDirection:"row",alignItems:"center",gap:10,marginVertical:16}}><View style={{height:1,flex:1,backgroundColor:dark.line}}/><Text style={{color:dark.muted,fontSize:11,fontWeight:"600"}}>{chatDateLabel(item.createdAt)}</Text><View style={{height:1,flex:1,backgroundColor:dark.line}}/></View>:null}
            <View style={{flexDirection:"row",gap:12,marginTop:group?12:3}}>
              {group?<PersonAvatar userId={item.authorId} name={item.authorName} hasPhoto={item.authorHasPhoto} photoVersion={item.authorPhotoVersion} size={40}/>:<View style={{width:40}}/>}
              <View style={{flex:1,gap:4,paddingBottom:3}}>
                {group?<View style={{flexDirection:"row",alignItems:"baseline",flexWrap:"wrap",gap:8}}><Text style={{color:dark.text,fontSize:14,fontWeight:"700"}}>{displayCopy(item.authorName)}{mine?" · You":""}</Text><Text style={{color:dark.muted,fontSize:10}}>{chatTimeLabel(item.createdAt)}</Text></View>:null}
                {location?<Pressable accessibilityRole="button" accessibilityLabel="Open meeting location" onPress={()=>openPin(location)} style={{backgroundColor:dark.panel,borderRadius:12,padding:12,gap:6}}>
                  <Text style={{color:dark.accent,fontWeight:"700"}}>Meeting location</Text><Text style={{color:dark.text}}>{location.name}</Text><Text style={{color:dark.accent,fontSize:12}}>Open in Google Maps ›</Text>
                </Pressable>:<Text style={{fontSize:15,color:dark.text,lineHeight:22}}>{displayCopy(item.text)}</Text>}
              </View>
            </View>
          </View>;
        }}/>
      {chatOpen?<View style={{flexShrink:0,paddingHorizontal:12,paddingVertical:10,borderTopColor:dark.line,borderTopWidth:1}}>
        <View style={{flexDirection:"row",alignItems:"flex-end",gap:8,backgroundColor:dark.panel,borderRadius:22,paddingHorizontal:8,paddingVertical:4}}>
          {isHost&&canShare?<Pressable accessibilityRole="button" accessibilityLabel="Send current location" onPress={confirmShare} disabled={sending||!!error} style={{width:44,height:44,alignItems:"center",justifyContent:"center"}}><Ionicons name="add" size={26} color={dark.muted}/></Pressable>:null}
          <TextInput ref={composer} accessibilityLabel="Message" showSoftInputOnFocus={true} editable={chatOpen&&!sending} value={input} onChangeText={setInput}
            placeholder="Message your group…" placeholderTextColor={dark.muted} maxLength={500} multiline
            style={{flex:1,minHeight:44,maxHeight:112,fontSize:15,color:dark.text,paddingHorizontal:8,paddingVertical:10}}/>
          <Pressable accessibilityRole="button" accessibilityLabel="Send message" onPress={()=>void submit()} disabled={!chatOpen||sending||!input.trim()||!!error}
            style={{width:44,height:44,borderRadius:22,backgroundColor:input.trim()?"#7444D8":"transparent",alignItems:"center",justifyContent:"center",opacity:sending||!input.trim()||!!error?.45:1}}>
            <Ionicons name="send" size={19} color="#FFFFFF"/>
          </Pressable>
        </View>
      </View>:!busy&&!error?<Text style={{color:dark.muted,textAlign:"center",padding:16}}>This chat is closed. History is read-only.</Text>:null}
    </View>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}
