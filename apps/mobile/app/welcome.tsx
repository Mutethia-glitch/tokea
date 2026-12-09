import { Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import { useEffect } from "react";
import { getAccessToken } from "@/api";
import { TokeaLogo, displaySerif } from "@/branding";
import { Screen } from "@/ui";
import { colors, layout, space } from "@/theme";

/** Local-first welcome. Both entry points use the same real phone OTP flow. */
export default function WelcomeScreen(){
  useEffect(()=>{
    let active=true;
    void getAccessToken().then(t=>{if(active&&t)router.replace("/(tabs)");}).catch(()=>{});
    return()=>{active=false;};
  },[]);
  const signIn=()=>router.push("/sign-in");
  return <Screen><ScrollView scrollsChildToFocus={false} removeClippedSubviews={false} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
    contentContainerStyle={{flexGrow:1,paddingBottom:layout.scrollBottom,gap:space.lg}}>
    <View style={{flexDirection:"row",alignItems:"center",justifyContent:"space-between",paddingVertical:space.sm}}>
      <TokeaLogo size={32}/>
      <Text style={{color:colors.brand,fontSize:11,fontWeight:"800",letterSpacing:1}}>MADE FOR KENYA</Text>
    </View>
    <View style={{backgroundColor:colors.night,borderRadius:28,overflow:"hidden",padding:space.section,gap:space.lg}}>
      <View pointerEvents="none" style={{position:"absolute",width:250,height:250,borderRadius:125,right:-95,top:-85,backgroundColor:colors.night2}}/>
      <View pointerEvents="none" style={{position:"absolute",width:220,height:220,borderRadius:110,right:-70,bottom:-130,borderWidth:28,borderColor:"rgba(255,255,255,.08)"}}/>
      <View style={{flexDirection:"row",alignItems:"center",gap:space.sm}}>
        <Ionicons name="location-outline" size={16} color="#DDD0FC"/>
        <Text style={{color:"#E8DAFF",fontSize:11,fontWeight:"800",letterSpacing:1.2}}>YOUR CITY. YOUR PEOPLE.</Text>
      </View>
      <Text accessibilityRole="header" style={{fontFamily:displaySerif,fontSize:42,lineHeight:48,letterSpacing:-1.2,color:"#FFFFFF"}}>Good company starts <Text style={{color:"#CAB1FF"}}>here.</Text></Text>
      <Text style={{fontSize:15,lineHeight:23,color:"#E5D7FF"}}>From a coffee catch-up to an evening out, find people who are up for meeting nearby.</Text>
      <View style={{flexDirection:"row",gap:space.sm}} accessible accessibilityLabel="Coffee, conversation and public meetups">
        {([{icon:"cafe-outline",label:"Coffee"},{icon:"chatbubbles-outline",label:"Connect"},{icon:"people-outline",label:"Meet"}] as const).map(item=>
          <View key={item.label} style={{flex:1,minHeight:80,alignItems:"center",justifyContent:"center",gap:space.sm,backgroundColor:"rgba(255,255,255,.11)",borderRadius:16}}>
            <Ionicons name={item.icon} color="#E8DAFF" size={27}/>
            <Text style={{color:"#FFFFFF",fontSize:11,fontWeight:"700"}}>{item.label}</Text>
          </View>)}
      </View>
    </View>
    <View style={{gap:space.sm}}>
      <Text accessibilityRole="header" style={{fontSize:22,fontWeight:"800",color:colors.ink,letterSpacing:-.4}}>Make real plans, nearby.</Text>
      <Text style={{fontSize:14,lineHeight:22,color:colors.muted}}>Discover meetups, request to join and chat with your group before meeting in a public place.</Text>
    </View>
    <View style={{backgroundColor:colors.card,borderWidth:1,borderColor:colors.border,borderRadius:layout.cardRadius,padding:layout.cardPadding,flexDirection:"row",alignItems:"center",gap:space.md}}>
      <View style={{width:42,height:42,borderRadius:14,backgroundColor:colors.brandSoft,alignItems:"center",justifyContent:"center"}}>
        <Ionicons name="shield-checkmark-outline" size={24} color={colors.brand}/>
      </View>
      <View style={{flex:1,gap:space.xs}}>
        <Text style={{fontSize:14,fontWeight:"800",color:colors.ink}}>For adults 18+ only</Text>
        <Text style={{fontSize:12,lineHeight:18,color:colors.muted}}>Age verification before hosting or joining.</Text>
      </View>
    </View>
    <View style={{gap:space.sm}}>
      <Pressable accessibilityRole="button" accessibilityLabel="Get started" onPress={signIn}
        style={({pressed})=>({backgroundColor:colors.brand,minHeight:56,borderRadius:layout.controlRadius,padding:space.lg,flexDirection:"row",alignItems:"center",justifyContent:"space-between",opacity:pressed?.86:1})}>
        <Text style={{fontSize:16,fontWeight:"800",color:"#FFFFFF"}}>Get started</Text>
        <Ionicons name="arrow-forward" size={22} color="#FFFFFF"/>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="I already have an account" onPress={signIn}
        style={{minHeight:layout.tapHeight,alignItems:"center",justifyContent:"center"}}>
        <Text style={{fontSize:14,fontWeight:"700",color:colors.brand}}>I already have an account</Text>
      </Pressable>
      <Text style={{textAlign:"center",color:colors.muted,fontSize:11}}>No pressure. No sales. Just good company.</Text>
    </View>
  </ScrollView></Screen>;
}
