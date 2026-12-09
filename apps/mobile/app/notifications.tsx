import { useCallback, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, RefreshControl, Text, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router, useFocusEffect } from "expo-router";
import { fetchInbox, markAllNotificationsRead, markNotificationRead, type InboxItem } from "@/api";
import { EmptyState, Eyebrow } from "@/ui";
import { colors, layout, space } from "@/theme";
import { displayCopy } from "@/display-copy";

export default function NotificationsScreen(){
  const [items,setItems]=useState<InboxItem[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState<string|null>(null);
  const refresh=useCallback(async()=>{
    setLoading(true);setError(null);
    try{
      await markAllNotificationsRead();
      setItems(await fetchInbox());
    }catch(caught){setError(caught instanceof Error?caught.message:"Unable to load notifications.");}
    finally{setLoading(false);}
  },[]);
  useFocusEffect(useCallback(()=>{void refresh();},[refresh]));

  async function openItem(item:InboxItem){
    try{await markNotificationRead(item.id);}catch{ /* Read-all already acknowledged it. */ }
    setItems(current=>current.map(n=>n.id===item.id?{...n,readAt:new Date().toISOString()}:n));
    if (item.route === "/profile") router.push("/(tabs)/profile");
    else if(item.route==="/verification")router.push("/verification");
    else if(item.route==="/requests")router.push("/(tabs)/requests");
    else{
      const chat=/^\/chats\/([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/.exec(item.route);
      if(chat?.[1])router.push({pathname:"/chats/[id]",params:{id:chat[1]}});
    }
  }

  return <View style={{flex:1,backgroundColor:colors.background}}>
    <FlatList scrollsChildToFocus={false} removeClippedSubviews={false} keyboardShouldPersistTaps="handled"
      style={{flex:1}}
      contentContainerStyle={{paddingHorizontal:layout.contentPadding,paddingTop:layout.contentTop,paddingBottom:layout.scrollBottom,maxWidth:layout.maxWidth,
        width:"100%",alignSelf:"center",flexGrow:1}}
      data={items}
      keyExtractor={item=>item.id}
      ListHeaderComponent={<View>
        <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={()=>router.back()}
          hitSlop={10} style={{height:44,width:44,borderRadius:14,backgroundColor:colors.card,
            borderWidth:1,borderColor:colors.border,alignItems:"center",justifyContent:"center",
            marginBottom:space.lg}}>
          <Ionicons name="arrow-back" size={21} color={colors.ink}/>
        </Pressable>
        <Eyebrow>YOUR UPDATES</Eyebrow>
        <Text style={{color:colors.ink,fontSize:29,fontWeight:"800",letterSpacing:-.85}}>
          Notifications
        </Text>
        <Text style={{color:colors.muted,fontSize:13,lineHeight:21,marginTop:space.sm,marginBottom:layout.sectionGap}}>
          Messages, invitations and updates — all in one place.
        </Text>
      </View>}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={()=>void refresh()}
        tintColor={colors.brand}/>}
      ListEmptyComponent={loading?<ActivityIndicator color={colors.brand}/>:
        error?<Text style={{color:colors.danger,lineHeight:22}}>{error}</Text>:
        <EmptyState icon="notifications-outline" title="All caught up"
          description="When someone invites you to a meetup or your age review changes, you'll see the update here."/>}
      renderItem={({item})=><Pressable
        onPress={()=>void openItem(item)} accessibilityRole="button"
        accessibilityLabel={displayCopy(item.title)+": "+displayCopy(item.body)}
        style={({pressed})=>({backgroundColor:colors.card,borderRadius:layout.cardRadius,
          padding:layout.cardPadding,borderWidth:1,borderColor:colors.border,marginBottom:layout.cardGap,
          opacity:pressed?.82:1})}>
        <View style={{flexDirection:"row",alignItems:"flex-start",gap:space.md}}>
          <View style={{height:42,width:42,borderRadius:14,alignItems:"center",
            justifyContent:"center",backgroundColor:colors.brandSoft}}>
            <Ionicons name={item.kind.includes("verification")||item.kind.includes("age_")?
              "shield-checkmark-outline":item.kind.includes("message")?"chatbubble-outline":
              "mail-outline"} size={21} color={colors.brand}/>
          </View>
          <View style={{flex:1}}>
            <Text style={{fontSize:15,fontWeight:"800",color:colors.ink,
              lineHeight:20}}>{displayCopy(item.title)}</Text>
            <Text style={{fontSize:13,color:colors.muted,lineHeight:20,
              marginTop:6}}>{displayCopy(item.body)}</Text>
            <Text style={{fontSize:11,color:colors.subtle,marginTop:11}}>
              {new Date(item.createdAt).toLocaleString()}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={colors.brand}/>
        </View>
      </Pressable>}
    />
  </View>;
}
