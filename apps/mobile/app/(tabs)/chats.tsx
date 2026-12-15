import { useCallback, useRef, useState } from "react";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router, useFocusEffect } from "expo-router";
import { EmptyState, GateCard, Heading, Paper, Screen, SectionHeading } from "@/ui";
import { colors, layout, space } from "@/theme";
import { displayCopy } from "@/display-copy";
import { listConversations, type Conversation } from "@/sessions";
import { ApiRequestError } from "@/api";
import { authGeneration } from "@/phone-login";
import { getVerificationStatus } from "@/verification";

export default function ChatsScreen(){
  const [chats,setChats]=useState<Conversation[]>([]);
  const [busy,setBusy]=useState(true);
  const [error,setError]=useState<string|null>(null);
  const [needsVerification,setNeedsVerification]=useState(false);
  const sequence=useRef(0);
  const load=useCallback(async()=>{
    const id=++sequence.current,account=authGeneration();
    setBusy(true);
    try{
      const status=await getVerificationStatus();
      if(id!==sequence.current)return;
      setNeedsVerification(!status.verified);
      if(!status.verified){setChats([]);setError(null);return;}
      const data=await listConversations();
      if(id===sequence.current){setChats(data.chats);setError(null);}
    }catch(e){if(id===sequence.current){if(account!==authGeneration()||(e instanceof ApiRequestError&&[401,403,404].includes(e.status)))setChats([]);setError(e instanceof Error?e.message:"Unable to load chats.");}}
    finally{if(id===sequence.current)setBusy(false);}
  },[]);
  useFocusEffect(useCallback(()=>{setChats([]);void load();const timer=setInterval(()=>void load(),10_000);return()=>{sequence.current++;clearInterval(timer);};},[load]));
  return <Screen><ScrollView scrollsChildToFocus={false} removeClippedSubviews={false} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
    refreshControl={<RefreshControl refreshing={busy} onRefresh={()=>void load()} colors={[colors.brand]}/>} contentContainerStyle={{paddingBottom:layout.scrollBottom}}>
    <Heading title="Conversations" subtitle="Real plans begin with good conversation."/>
    {needsVerification?<GateCard title="Chats are for verified members"
      description="Chats open after your age is approved and a host accepts your request. You can still discover meetups now."
      onPress={()=>router.push("/(tabs)/profile")}/>:null}
    {busy&&chats.length===0?<ActivityIndicator color={colors.brand} style={{marginTop:space.lg}}/>:null}
    {error?<View style={{backgroundColor:colors.brandPale,
      padding:layout.cardPadding,borderRadius:layout.cardRadius,marginBottom:layout.cardGap}}>
      <Text style={{color:colors.ink,fontSize:13}}>{error}</Text>
    </View>:null}
    {!busy&&!error&&!needsVerification&&chats.length===0?<EmptyState
      icon="chatbubbles-outline"
      title="Your chats will appear here"
      description="Your hosted meetups and accepted join requests will appear here."
      action="Browse meetups" onPress={()=>router.navigate("/(tabs)")}/>:null}
    {chats.length>0?<SectionHeading title="Your conversations" caption="Hosted meetups and approved conversations"/>:null}
    {chats.map(item=><Pressable key={item.sessionId}
      accessibilityRole="button" accessibilityLabel={"Open chat for "+displayCopy(item.title)}
      onPress={()=>router.push({pathname:"/chats/[id]",params:{id:item.sessionId}})}>
      <Paper>
        <View style={{flexDirection:"row",alignItems:"center",gap:space.md}}>
          <View style={{height:50,width:50,borderRadius:16,alignItems:"center",
            justifyContent:"center",backgroundColor:colors.brandSoft}}>
            <Ionicons name="chatbubbles-outline" size={23} color={colors.brand}/>
          </View>
          <View style={{flex:1}}>
            <Text style={{fontSize:15,fontWeight:"800",color:colors.ink}}
              numberOfLines={2}>{displayCopy(item.title)}</Text>
            <Text style={{fontSize:12,color:colors.muted,marginTop:space.xs}}>
              {displayCopy(item.category)} · {displayCopy(item.neighbourhood)}
            </Text>
            <Text style={{fontSize:11,color:colors.success,marginTop:space.xs}}>
              {item.isHost?"You host this meetup":"Approved guest"}{item.chatOpen?"":" · Ended"}
            </Text>
            {item.lastMessage?<Text numberOfLines={1} style={{fontSize:12,color:colors.muted,marginTop:space.xs}}>{displayCopy(item.lastMessage)}</Text>:null}
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.brand}/>
        </View>
      </Paper>
    </Pressable>)}
  </ScrollView></Screen>;
}
