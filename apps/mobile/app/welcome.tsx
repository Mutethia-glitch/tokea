import { useEffect } from "react";
import { Image, Pressable, ScrollView, Text, View, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import { getAccessToken } from "@/api";
import { lovableColors as c, WELCOME_HERO, useLovableFonts } from "@/lovable-design";
import { PremiumButton } from "@/premium-button";

/** Native translation of the approved Lovable welcome; both CTAs use real OTP. */
export default function WelcomeScreen(){
  const fonts=useLovableFonts();
  const {height,width}=useWindowDimensions();
  useEffect(()=>{
    let active=true;
    void getAccessToken().then(t=>{if(active&&t)router.replace("/(tabs)");}).catch(()=>{});
    if(WELCOME_HERO.startsWith("https://"))void Image.prefetch(WELCOME_HERO).catch(()=>{});
    return()=>{active=false;};
  },[]);
  const signIn=()=>router.push("/sign-in");
  const heroHeight=Math.max(285,Math.round(height*.42));
  return <SafeAreaView edges={["top","bottom"]} style={{flex:1,backgroundColor:c.card}}>
    <ScrollView scrollsChildToFocus={false} removeClippedSubviews={false} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
      contentContainerStyle={{flexGrow:1,alignItems:"center"}}>
      <View style={{width:"100%",maxWidth:490,backgroundColor:c.card}}>
        <View style={{height:heroHeight,borderBottomLeftRadius:32,borderBottomRightRadius:32,overflow:"hidden",backgroundColor:c.ink}}>
          <Image source={{uri:WELCOME_HERO,cache:"force-cache"}} resizeMode="cover" accessibilityLabel="Friends sharing a relaxed moment at a Nairobi cafe"
            style={{position:"absolute",top:0,left:0,right:0,bottom:0,width:"100%",height:"100%",opacity:.8}}/>
          <View pointerEvents="none" style={{position:"absolute",top:0,left:0,right:0,height:heroHeight*.24,backgroundColor:"rgba(41,26,67,.15)"}}/>
          {Array.from({length:16},(_,i)=><View key={i} pointerEvents="none" style={{position:"absolute",left:0,right:0,bottom:i*heroHeight*.55/16,height:heroHeight*.55/16+1,backgroundColor:`rgba(41,26,67,${.75*(1-i/16)**1.7})`}}/>)}
          <View accessible accessibilityLabel="Tokea" style={{position:"absolute",left:24,top:24,borderRadius:24,backgroundColor:"rgba(255,255,255,.96)",paddingHorizontal:16,paddingVertical:10,flexDirection:"row",alignItems:"center",gap:10}}>
            <Image source={require("../assets/brand-mark.png")} resizeMode="contain" style={{width:36,height:32}}/>
            <Text style={{fontFamily:fonts.display,fontSize:32,letterSpacing:-1.1,color:c.primary,includeFontPadding:false}}>tokea</Text>
          </View>
          <View style={{position:"absolute",left:24,bottom:20,flexDirection:"row",alignItems:"center",gap:6}}>
            <Ionicons name="location-outline" size={16} color="#FFFFFF"/>
            <Text style={{fontFamily:fonts.body,color:"#FFFFFF",fontSize:13,fontWeight:"800"}}>Nairobi, Kenya</Text>
          </View>
        </View>
        <View style={{paddingHorizontal:24,paddingTop:28,paddingBottom:32}}>
          <Text style={{fontFamily:fonts.body,fontSize:11,letterSpacing:1.9,fontWeight:"800",color:c.primary}}>SOCIAL DISCOVERY, REIMAGINED</Text>
          <Text accessibilityRole="header" style={{fontFamily:fonts.display,fontSize:Math.min(46,Math.max(38,width*.115)),letterSpacing:-1.45,color:c.ink,marginTop:12,includeFontPadding:false}}>Find your people. Share a drink.</Text>
          <Text style={{fontFamily:fonts.body,fontSize:14,lineHeight:24,color:c.muted,marginTop:16}}>Casual plans, genuine company and public places. This is about connection—not dating or alcohol sales.</Text>
          <View style={{marginTop:24,minHeight:46,borderRadius:24,borderWidth:1,borderColor:c.border,backgroundColor:c.lilac,justifyContent:"center",paddingHorizontal:16,paddingVertical:12}}>
            <Text style={{fontFamily:fonts.body,color:c.ink,fontSize:13,fontWeight:"800",textAlign:"center",letterSpacing:.25}}>For adults 18+ only</Text>
          </View>
          <View style={{marginTop:20}}>
            <PremiumButton label="Get started" large shadow rightIcon="arrow-forward" onPress={signIn}/>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Sign in" onPress={signIn} style={{minHeight:44,justifyContent:"center",marginTop:8}}>
            <Text style={{fontFamily:fonts.body,textAlign:"center",fontSize:13,color:c.muted}}>Already exploring? <Text style={{color:c.primary,fontWeight:"800",textDecorationLine:"underline"}}>Sign in</Text></Text>
          </Pressable>
          <View style={{flexDirection:"row",justifyContent:"center",alignItems:"center",gap:7,marginTop:8}}>
            <Ionicons name="shield-checkmark-outline" size={15} color={c.primary}/>
            <Text style={{fontFamily:fonts.body,fontSize:11,color:c.muted,flexShrink:1,textAlign:"center"}}>Public venues · Mutual requests · Accepted chats</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  </SafeAreaView>;
}
