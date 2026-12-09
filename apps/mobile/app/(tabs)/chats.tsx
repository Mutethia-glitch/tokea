import { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router, useFocusEffect } from "expo-router";
import { EmptyState, GateCard, Heading, Paper, Screen, SectionHeading } from "@/ui";
import { colors, layout, space } from "@/theme";
import { displayCopy } from "@/display-copy";
import { listRequests, type NativeRequest } from "@/sessions";
import { getVerificationStatus } from "@/verification";

export default function ChatsScreen(){
  const [chats,setChats]=useState<NativeRequest[]>([]);
  const [busy,setBusy]=useState(true);
  const [error,setError]=useState<string|null>(null);
  const [needsVerification,setNeedsVerification]=useState(false);
  const load=useCallback(async()=>{
    setBusy(true);setError(null);
    try{
      const status=await getVerificationStatus();
      setNeedsVerification(!status.verified);
      if(!status.verified){setChats([]);return;}
      const r=await listRequests();
      const unique=new Map<string,NativeRequest>();
      for(const item of [...r.incoming,...r.sent]){
        if(item.status==="accepted"&&!unique.has(item.sessionId))unique.set(item.sessionId,item);
      }
      setChats([...unique.values()]);
    }catch(e){setChats([]);setError(e instanceof Error?e.message:"Unable to load chats.");}
    finally{setBusy(false);}
  },[]);
  useFocusEffect(useCallback(()=>{void load();},[load]));
  return <Screen><ScrollView scrollsChildToFocus={false} removeClippedSubviews={false} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
    contentContainerStyle={{paddingBottom:layout.scrollBottom}}>
    <Heading title="Conversations" subtitle="Real plans begin with good conversation."/>
    {needsVerification?<GateCard title="Chats are for verified members"
      description="Chats open after your age is approved and a host accepts your request. You can still discover meetups now."
      onPress={()=>router.push("/(tabs)/profile")}/>:null}
    {busy?<ActivityIndicator color={colors.brand} style={{marginTop:space.lg}}/>:null}
    {error?<View style={{backgroundColor:colors.brandPale,
      padding:layout.cardPadding,borderRadius:layout.cardRadius,marginBottom:layout.cardGap}}>
      <Text style={{color:colors.ink,fontSize:13}}>{error}</Text>
    </View>:null}
    {!busy&&!error&&!needsVerification&&chats.length===0?<EmptyState
      icon="chatbubbles-outline"
      title="Your chats will appear here"
      description="Once a host accepts your request, you'll have a private place to coordinate the meetup."
      action="Browse meetups" onPress={()=>router.navigate("/(tabs)")}/>:null}
    {chats.length>0?<SectionHeading title="Your conversations" caption="Only confirmed members can chat"/>:null}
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
              Confirmed members only
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.brand}/>
        </View>
      </Paper>
    </Pressable>)}
  </ScrollView></Screen>;
}
