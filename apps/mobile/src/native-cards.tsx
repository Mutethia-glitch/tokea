import { LOCAL_MURATINA_SOURCE } from "./muratina-local";
import type { ReactNode } from "react";
import { ImageBackground, Linking, Pressable, Text, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { getDrinkBanner } from "./drink-photos";
import { PersonAvatar } from "./person-avatar";
import { colors, layout, space } from "./theme";
import { displayCopy } from "./display-copy";
import type { NativeSession, Category } from "./sessions";
import { meetupTimeLabel } from "./meetup-time";

const bannerColors:Record<string,string>={
  Beer:"#FFF1D6",Wine:"#F7E9F0",Cocktails:"#F1E8FF",Muratina:"#F5EEDB",
  Whiskey:"#F8E9DA",Vodka:"#E8F2FB",Gin:"#EAF5EE",Rum:"#F8EBDA",
  Tequila:"#E9F5F0",Brandy:"#F7EBD8",Spirits:"#F0EAFB",
  Coffee:"#F5EEE7","Soft drinks":"#E9F7FA",Tea:"#EFF6E7",
};

export function Pill({selected,children,onPress}:{selected:boolean;children:ReactNode;onPress:()=>void}){
  return <Pressable onPress={onPress} accessibilityRole="button"
    accessibilityState={{selected}} style={({pressed})=>({
      borderWidth:1,borderColor:selected?colors.brand:colors.border,
      backgroundColor:selected?colors.brand:colors.card,
      paddingHorizontal:space.lg,paddingVertical:space.sm,minHeight:layout.tapHeight,borderRadius:24,alignItems:"center",
      justifyContent:"center",flexShrink:0,opacity:pressed?.82:1,
    })}>
    <Text style={{fontSize:13,color:selected?"#FFFFFF":colors.muted,
      fontWeight:selected?"700":"600"}}>{children}</Text>
  </Pressable>;
}

export function Action({label,onPress,secondary=false,disabled=false}:{
  label:string;onPress:()=>void;secondary?:boolean;disabled?:boolean;
}){
  return <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button"
    accessibilityState={{disabled}}
    style={({pressed})=>({
      backgroundColor:secondary?colors.card:colors.brand,
      borderWidth:secondary?1:0,borderColor:colors.borderStrong,borderRadius:layout.controlRadius,
      minHeight:layout.controlHeight,paddingHorizontal:space.lg,paddingVertical:space.md,alignItems:"center",justifyContent:"center",
      opacity:disabled?.45:pressed?.85:1,
    })}>
    <Text style={{color:secondary?colors.ink:"#FFFFFF",fontWeight:"700",
      letterSpacing:-.1,fontSize:14,lineHeight:20,textAlign:"center",flexShrink:1}}>{label}</Text>
  </Pressable>;
}

export function VerifiedBadge({size=19}:{size?:number}){
  return <View accessible accessibilityLabel="Age verified" style={{width:size,height:size,alignItems:"center",justifyContent:"center"}}>
    <Ionicons name="checkmark-circle" color="#1684E8" size={size}/>
  </View>;
}
export function BannerCredit({category}:{category:Category}){
  if(category!=="Muratina"||LOCAL_MURATINA_SOURCE==="owner-supplied")return null;
  return <View style={{flexDirection:"row",flexWrap:"wrap",gap:4,marginTop:5}}>
    <Text accessibilityRole="link" onPress={()=>void Linking.openURL("https://commons.wikimedia.org/wiki/File:%22Mratina%22_drink_served_in_a_calabash.jpg").catch(()=>{})}
      style={{fontSize:10,color:colors.muted}}>Photo: Re-sendings · cropped to fit ·</Text>
    <Text accessibilityRole="link" onPress={()=>void Linking.openURL("https://creativecommons.org/licenses/by-sa/4.0/").catch(()=>{})}
      style={{fontSize:10,color:colors.brand}}>CC BY-SA 4.0</Text>
  </View>;
}

export function SessionCard({session,onPress}:{session:NativeSession;onPress:()=>void}){
  const bg=bannerColors[session.category]??colors.brandSoft;
  return <Pressable onPress={onPress} accessibilityRole="button"
    accessibilityLabel={displayCopy(session.hostName)+": "+displayCopy(session.title)+", "+session.category}
    style={({pressed})=>({backgroundColor:colors.card,borderWidth:1,borderColor:colors.border,
      borderRadius:layout.cardRadius,overflow:"hidden",marginBottom:layout.cardGap,opacity:pressed?.93:1})}>
    <ImageBackground source={{uri:getDrinkBanner(session.category)}}
      imageStyle={{resizeMode:"cover"}} style={{backgroundColor:bg,height:164,justifyContent:"space-between"}}>
      <View style={{alignSelf:"flex-start",margin:14,backgroundColor:"rgba(24,19,40,.78)",
        borderRadius:50,paddingVertical:7,paddingHorizontal:12,flexDirection:"row",alignItems:"center",gap:6}}>
        <Ionicons name="wine-outline" color="#FFF" size={13}/>
        <Text style={{fontSize:11,color:"#FFF",fontWeight:"700"}}>{displayCopy(session.category)}</Text>
      </View>
      <View style={{alignSelf:"flex-end",margin:12,backgroundColor:"rgba(255,255,255,.94)",
        borderRadius:50,paddingVertical:7,paddingHorizontal:11}}>
        <Text style={{fontSize:11,color:colors.ink,fontWeight:"700"}}>{session.seatsLeft} seats left</Text>
      </View>
    </ImageBackground>
    <View style={{padding:layout.cardPadding}}>
      <Text style={{color:colors.ink,fontSize:18,lineHeight:25,fontWeight:"800",
        letterSpacing:-.25}} numberOfLines={2}>{displayCopy(session.title)}</Text>
      {session.bio?.trim()?<Text numberOfLines={3} style={{fontSize:14,color:colors.muted,lineHeight:21,marginTop:space.sm}}>{displayCopy(session.bio)}</Text>:null}
      <View style={{flexDirection:"row",alignItems:"center",gap:space.md,marginTop:space.lg}}>
        <PersonAvatar userId={session.hostId} name={session.hostName} hasPhoto={session.hostHasPhoto}
          photoVersion={session.hostPhotoVersion} size={36}/>
        <View style={{flex:1,flexDirection:"row",alignItems:"center",gap:4}}>
          <Text style={{color:colors.muted,fontSize:12,flexShrink:1}} numberOfLines={1}>Hosted by <Text style={{fontWeight:"700",color:colors.text}}>{displayCopy(session.hostName)}</Text></Text>
          {session.hostVerified===true?<VerifiedBadge size={16}/>:null}
        </View>
        <Ionicons name="arrow-forward-circle-outline" color={colors.brand} size={24}/>
      </View>
      <View style={{height:1,backgroundColor:colors.border,marginVertical:space.md}}/>
      <View style={{flexDirection:"row",flexWrap:"wrap",alignItems:"center",columnGap:space.lg,rowGap:space.sm}}>
        <View style={{flexDirection:"row",alignItems:"center",gap:space.xs,maxWidth:"100%",flexShrink:1}}>
          <Ionicons name="location-outline" color={colors.brand} size={16}/>
          <Text style={{fontSize:13,color:colors.muted,flexShrink:1}}>{displayCopy(session.neighbourhood)}</Text>
        </View>
        <View style={{flexDirection:"row",alignItems:"center",gap:space.xs,maxWidth:"100%",flexShrink:1}}>
          <Ionicons name="time-outline" color={colors.brand} size={16}/>
          <Text style={{fontSize:13,color:colors.muted,flexShrink:1}}>{meetupTimeLabel(session.startsAt)}</Text>
        </View>
      </View>
      {session.distanceLabel?<View style={{alignSelf:"flex-start",flexDirection:"row",alignItems:"center",gap:6,marginTop:space.md,paddingHorizontal:space.md,paddingVertical:space.sm,borderRadius:12,backgroundColor:colors.brandPale}}>
        <Ionicons name="navigate-outline" color={colors.brand} size={13}/>
        <Text style={{fontSize:11,fontWeight:"700",color:colors.brand}}>{session.distanceLabel}</Text>
      </View>:null}
      <BannerCredit category={session.category}/>
    </View>
  </Pressable>;
}

export function MessageBox({text}:{text:string}){
  return <View style={{padding:layout.cardPadding,backgroundColor:colors.brandPale,borderRadius:layout.controlRadius,
    marginBottom:16,borderWidth:1,borderColor:"#E9DFFC",flexDirection:"row",gap:10,alignItems:"flex-start"}}>
    <Ionicons name="information-circle-outline" size={19} color={colors.brand}/>
    <Text style={{fontSize:13,color:colors.text,lineHeight:21,flex:1}}>{displayCopy(text)}</Text>
  </View>;
}
