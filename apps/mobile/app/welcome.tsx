import { Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import { useEffect } from "react";
import { getAccessToken } from "@/api";
import { TokeaLogo, displaySerif } from "@/branding";
import { Screen } from "@/ui";
import { colors, layout, space } from "@/theme";

/** Real phone/OTP onboarding. No fake production login or age bypass. */
export default function WelcomeScreen(){
  useEffect(()=>{
    let active=true;
    void getAccessToken().then(t=>{if(active&&t)router.replace("/(tabs)");});
    return()=>{active=false;};
  },[]);
  return <Screen><ScrollView scrollsChildToFocus={false} removeClippedSubviews={false} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
    contentContainerStyle={{flexGrow:1,paddingBottom:layout.scrollBottom}}>
    <View style={{flexDirection:"row",alignItems:"center",justifyContent:"space-between",
      marginBottom:27}}>
      <TokeaLogo size={28}/>
      <View style={{backgroundColor:colors.brandPale,borderRadius:22,
        paddingHorizontal:12,paddingVertical:8}}>
        <Text style={{color:colors.brand,fontSize:11,fontWeight:"800"}}>KENYA · 18+</Text>
      </View>
    </View>

    <View style={{backgroundColor:colors.night,borderRadius:31,
      minHeight:270,overflow:"hidden",justifyContent:"center",padding:27,marginBottom:30}}>
      <View pointerEvents="none" style={{position:"absolute",width:260,height:260,
        borderRadius:130,right:-110,top:-105,backgroundColor:colors.night2}}/>
      <View pointerEvents="none" style={{position:"absolute",width:245,height:245,
        borderRadius:125,borderWidth:36,borderColor:"rgba(255,255,255,.055)",
        right:-55,bottom:-155}}/>
      <View style={{alignSelf:"flex-start",backgroundColor:"rgba(255,255,255,.12)",
        paddingHorizontal:12,paddingVertical:7,borderRadius:25,marginBottom:22,
        flexDirection:"row",alignItems:"center",gap:8}}>
        <Ionicons name="people-outline" size={14} color="#DDD0FC"/>
        <Text style={{color:"#E8DAFF",fontSize:10,letterSpacing:1.2,fontWeight:"800"}}>
          REAL PEOPLE. REAL PLANS.
        </Text>
      </View>
      <Text style={{fontFamily:displaySerif,fontSize:46,lineHeight:51,letterSpacing:-1.5,
        color:"#FFFFFF"}}>Find your people.</Text>
      <Text style={{fontFamily:displaySerif,fontSize:46,lineHeight:51,letterSpacing:-1.5,
        color:"#CAB1FF"}}>Share a drink.</Text>
      <Text style={{color:"#DDD2F1",fontSize:13,lineHeight:21,marginTop:18,maxWidth:300}}>
        Good company is closer than you think.
      </Text>
    </View>

    <Text style={{fontWeight:"800",fontSize:21,color:colors.ink,
      letterSpacing:-.5,marginBottom:10}}>Meet up, the easy way.</Text>
    <Text style={{fontSize:14,lineHeight:23,color:colors.muted,marginBottom:22}}>
      Discover who's up for a casual drink nearby, ask to join, and meet somewhere public.
    </Text>
    <View style={{flexDirection:"row",gap:space.sm,marginBottom:layout.sectionGap}}>
      {[
        {name:"compass-outline" as const,label:"Discover"},
        {name:"chatbubbles-outline" as const,label:"Connect"},
        {name:"people-outline" as const,label:"Meet"},
      ].map(item=><View key={item.label}
        style={{flex:1,alignItems:"center",gap:9,backgroundColor:colors.card,
          borderRadius:layout.cardRadius,borderWidth:1,borderColor:colors.border,paddingVertical:space.lg,paddingHorizontal:space.sm}}>
        <Ionicons name={item.name} color={colors.brand} size={23}/>
        <Text style={{fontSize:11,fontWeight:"800",color:colors.ink}}>{item.label}</Text>
      </View>)}
    </View>
    <View style={{borderWidth:1,borderColor:colors.border,backgroundColor:colors.card,
      borderRadius:layout.cardRadius,padding:layout.cardPadding,flexDirection:"row",alignItems:"center",gap:space.md,marginBottom:layout.cardGap}}>
      <View style={{height:37,width:37,borderRadius:12,backgroundColor:colors.brandSoft,
        justifyContent:"center",alignItems:"center"}}>
        <Ionicons name="shield-checkmark-outline" color={colors.brand} size={20}/>
      </View>
      <Text style={{fontSize:14,fontWeight:"800",color:colors.ink}}>For adults 18+ only</Text>
    </View>
    <Pressable accessibilityRole="button" accessibilityLabel="Get started"
      onPress={()=>router.push("/sign-in")}
      style={({pressed})=>({backgroundColor:colors.brand,minHeight:56,borderRadius:layout.controlRadius,
        paddingHorizontal:space.lg,paddingVertical:space.md,flexDirection:"row",alignItems:"center",
        justifyContent:"space-between",opacity:pressed?.86:1})}>
      <Text style={{fontSize:16,fontWeight:"800",color:"#FFFFFF"}}>Get started</Text>
      <Ionicons name="arrow-forward-circle" color="#FFFFFF" size={26}/>
    </Pressable>
    <Text style={{textAlign:"center",color:colors.subtle,fontSize:11,marginTop:16}}>
      No pressure. No sales. Just good company.
    </Text>
  </ScrollView></Screen>;
}
