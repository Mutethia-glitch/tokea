import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, FlatList, KeyboardAvoidingView, Linking, Platform, Pressable, Text, TextInput, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { EmptyState } from "@/ui";
import { MessageBox } from "@/native-cards";
import { colors, layout } from "@/theme";
import { displayCopy } from "@/display-copy";
import { currentUserId } from "@/phone-login";
import { loadChat, shareMeetupLocation, sendMessage, type NativeMessage, type VenuePin } from "@/sessions";

export default function SessionChat(){
  const {id}=useLocalSearchParams<{id:string}>();
  const [messages,setMessages]=useState<NativeMessage[]>([]);
  const [myId,setMyId]=useState<string|null>(null);
  const [input,setInput]=useState("");
  const [error,setError]=useState<string|null>(null);
  const [busy,setBusy]=useState(true);
  const [sending,setSending]=useState(false);
  const [canShare,setCanShare]=useState(false);

  const refresh=useCallback(async()=>{
    if(!id)return;
    try{const data=await loadChat(id);setMessages(data.messages);setCanShare(data.canShareLocation===true);setError(null);}
    catch(e){setMessages([]);setCanShare(false);setError(e instanceof Error?e.message:"Unable to open this chat.");}
    finally{setBusy(false);}
  },[id]);
  useFocusEffect(useCallback(()=>{
    setBusy(true);void currentUserId().then(setMyId);void refresh();
    const interval=setInterval(()=>void refresh(),10_000);
    return()=>clearInterval(interval);
  },[refresh]));
  async function submit(){
    if(!id||!input.trim())return;
    setSending(true);
    try{await sendMessage(id,input.trim());setInput("");await refresh();}
    catch(e){setError(e instanceof Error?e.message:"Unable to send message.");}
    finally{setSending(false);}
  }
  function openPin(pin:VenuePin){
    const coords=pin.latitude+","+pin.longitude;
    const maps="https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(coords);
    const open=(url:string)=>void Linking.openURL(url).catch(()=>Linking.openURL(maps).catch(()=>Alert.alert("Unable to open maps")));
    Alert.alert("Open meeting location",pin.name,[
      {text:"Google Maps",onPress:()=>open(maps)},
      {text:Platform.OS==="ios"?"Apple Maps":"Choose map app",onPress:()=>open(Platform.OS==="ios"?"https://maps.apple.com/?ll="+coords:"geo:"+coords+"?q="+coords+"("+encodeURIComponent(pin.name)+")")},
      {text:"Waze",onPress:()=>open("https://waze.com/ul?ll="+coords+"&navigate=yes")},
      {text:"Cancel",style:"cancel"}
    ]);
  }
  function confirmShare(){
    if(!id||!canShare||sending)return;
    Alert.alert("Send location?","Share the saved public meeting pin with this meetup's approved group. People you approve later can also see the pin while the meetup is active.",[
      {text:"Cancel",style:"cancel"},
      {text:"Send location",onPress:()=>void (async()=>{
        setSending(true);
        try{await shareMeetupLocation(id);await refresh();}
        catch(e){Alert.alert("Unable to send location",e instanceof Error?e.message:"Try again.");}
        finally{setSending(false);}
      })()}
    ]);
  }
  return <KeyboardAvoidingView style={{flex:1,backgroundColor:colors.background}}
    behavior={Platform.OS==="ios"?"padding":undefined}>
    <View style={{width:"100%",maxWidth:layout.maxWidth,alignSelf:"center",flex:1,
      paddingHorizontal:19}}>
      <View style={{flexDirection:"row",alignItems:"center",gap:13,
        paddingTop:15,paddingBottom:16,borderBottomColor:colors.border,borderBottomWidth:1}}>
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
      {error?<View style={{marginTop:12}}><MessageBox text={error}/></View>:null}
      <FlatList scrollsChildToFocus={false} removeClippedSubviews={false} keyboardShouldPersistTaps="handled" data={messages} keyExtractor={item=>item.id}
        style={{flex:1}}
        contentContainerStyle={{paddingVertical:19,gap:11,flexGrow:1}}
        ListEmptyComponent={!busy&&!error?<EmptyState icon="chatbubble-ellipses-outline"
          title="Say hello to your group"
          description="This is your space to make plans. Keep the conversation respectful and meet in public."/>:undefined}
        renderItem={({item})=>{
          const mine=!!myId&&item.authorId===myId;
          return <View style={{alignSelf:mine?"flex-end":"flex-start",
            maxWidth:"87%",padding:15,borderRadius:19,
            borderBottomRightRadius:mine?5:19,borderBottomLeftRadius:mine?19:5,
            backgroundColor:mine?colors.brand:colors.card,
            borderColor:mine?colors.brand:colors.border,borderWidth:1}}>
            {!mine?<Text style={{color:colors.brand,fontWeight:"800",fontSize:11}}>
              {displayCopy(item.authorName)}
            </Text>:null}
            {item.location?<Pressable accessibilityRole="button" accessibilityLabel="Open meeting location" onPress={()=>openPin(item.location!)}
              style={{minWidth:175,gap:8,paddingVertical:7}}>
              <View style={{flexDirection:"row",gap:7,alignItems:"center"}}><Ionicons name="location" size={22} color={mine?"#FFFFFF":colors.brand}/><Text style={{fontWeight:"800",color:mine?"#FFFFFF":colors.ink}}>Meeting location</Text></View>
              <Text style={{color:mine?"#FFFFFF":colors.ink,fontSize:14}}>{item.location.name}</Text>
              <Text style={{color:mine?"#E5D7FF":colors.brand,fontWeight:"700",fontSize:12}}>Open in Maps ›</Text>
            </Pressable>:<Text style={{color:mine?"#FFFFFF":colors.ink,marginTop:mine?0:6,
              fontSize:14,lineHeight:21}}>{displayCopy(item.text)}</Text>}
            <Text style={{fontSize:10,color:mine?"#E5D7FF":colors.subtle,marginTop:9,
              alignSelf:"flex-end"}}>
              {new Date(item.createdAt).toLocaleTimeString("en-KE",
                {hour:"numeric",minute:"2-digit"})}
            </Text>
          </View>;
        }}/>
      {canShare?<Pressable accessibilityRole="button" disabled={sending} onPress={confirmShare}
        style={{flexDirection:"row",alignItems:"center",justifyContent:"center",gap:8,padding:12,backgroundColor:colors.brandSoft,borderRadius:13}}>
        <Ionicons name="location-outline" color={colors.brand} size={19}/><Text style={{color:colors.brand,fontWeight:"800"}}>Send location</Text>
      </Pressable>:null}
      <View style={{flexDirection:"row",alignItems:"center",gap:9,
        paddingVertical:13,borderTopColor:colors.border,borderTopWidth:1}}>
        <TextInput accessibilityLabel="Message" value={input} onChangeText={setInput}
          placeholder="Write a message…" placeholderTextColor={colors.subtle}
          maxLength={500} multiline
          style={{flex:1,minHeight:48,maxHeight:110,borderWidth:1,
            borderColor:colors.borderStrong,borderRadius:17,backgroundColor:colors.card,
            color:colors.ink,paddingHorizontal:15,paddingVertical:10,fontSize:14}}/>
        <Pressable accessibilityRole="button" accessibilityLabel="Send message"
          onPress={()=>void submit()} disabled={sending||!input.trim()||!!error}
          style={{width:48,height:48,borderRadius:16,backgroundColor:colors.brand,
            alignItems:"center",justifyContent:"center",
            opacity:sending||!input.trim()||!!error?.45:1}}>
          <Ionicons name="send" size={20} color="#FFFFFF"/>
        </Pressable>
      </View>
    </View>
  </KeyboardAvoidingView>;
}
