import { useCallback, useState } from "react";
import { ActivityIndicator, FlatList, KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { EmptyState } from "@/ui";
import { MessageBox } from "@/native-cards";
import { colors, layout } from "@/theme";
import { displayCopy } from "@/display-copy";
import { currentUserId } from "@/phone-login";
import { listMessages, sendMessage, type NativeMessage } from "@/sessions";

export default function SessionChat(){
  const {id}=useLocalSearchParams<{id:string}>();
  const [messages,setMessages]=useState<NativeMessage[]>([]);
  const [myId,setMyId]=useState<string|null>(null);
  const [input,setInput]=useState("");
  const [error,setError]=useState<string|null>(null);
  const [busy,setBusy]=useState(true);
  const [sending,setSending]=useState(false);

  const refresh=useCallback(async()=>{
    if(!id)return;
    try{setMessages(await listMessages(id));setError(null);}
    catch(e){setError(e instanceof Error?e.message:"Unable to open this chat.");}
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
            <Text style={{color:mine?"#FFFFFF":colors.ink,marginTop:mine?0:6,
              fontSize:14,lineHeight:21}}>{displayCopy(item.text)}</Text>
            <Text style={{fontSize:10,color:mine?"#E5D7FF":colors.subtle,marginTop:9,
              alignSelf:"flex-end"}}>
              {new Date(item.createdAt).toLocaleTimeString("en-KE",
                {hour:"numeric",minute:"2-digit"})}
            </Text>
          </View>;
        }}/>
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
