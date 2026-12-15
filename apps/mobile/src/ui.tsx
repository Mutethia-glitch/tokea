import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { colors, layout, space } from "./theme";
import { displayCopy } from "./display-copy";

export function Screen({ children }: { children: ReactNode }) {
  return <View style={{flex:1,backgroundColor:colors.background}}>
    <View style={{width:"100%",maxWidth:layout.maxWidth,alignSelf:"center",flex:1,paddingHorizontal:layout.contentPadding,paddingTop:layout.contentTop}}>
      {children}
    </View>
  </View>;
}

export function Heading({title,subtitle}:{title:string;subtitle?:string}){
  return <View style={{marginBottom:layout.sectionGap}}>
    <Text style={{fontSize:29,fontWeight:"800",letterSpacing:-0.95,color:colors.ink,lineHeight:36}}>
      {displayCopy(title)}
    </Text>
    {subtitle?<Text style={{fontSize:14,color:colors.muted,lineHeight:22,marginTop:space.sm}}>
      {displayCopy(subtitle)}
    </Text>:null}
  </View>;
}

export function Paper({children}:{children:ReactNode}){
  return <View style={{backgroundColor:colors.card,borderColor:colors.border,borderWidth:1,
    borderRadius:layout.cardRadius,padding:layout.cardPadding,marginBottom:layout.cardGap}}>
    {children}
  </View>;
}

export function Eyebrow({children}:{children:ReactNode}){
  return <Text style={{fontSize:10,fontWeight:"800",letterSpacing:1.8,color:colors.brand,
    marginBottom:9,textTransform:"uppercase"}}>{children}</Text>;
}

export function SectionHeading({title,caption,action,onPress}:{
  title:string;caption?:string;action?:string;onPress?:()=>void;
}){
  return <View style={{flexDirection:"row",alignItems:"center",justifyContent:"space-between",
    marginTop:space.xs,marginBottom:space.md,gap:space.md}}>
    <View style={{flex:1}}>
      <Text style={{fontSize:19,fontWeight:"800",letterSpacing:-0.45,color:colors.ink}}>{title}</Text>
      {caption?<Text style={{fontSize:12,color:colors.subtle,marginTop:3,lineHeight:18}}>{caption}</Text>:null}
    </View>
    {action&&onPress?<Pressable accessibilityRole="button" onPress={onPress}
      hitSlop={8} style={{flexDirection:"row",alignItems:"center",gap:4,minHeight:44}}>
      <Text style={{color:colors.brand,fontWeight:"700",fontSize:12}}>{action}</Text>
      <Ionicons name="chevron-forward" color={colors.brand} size={13}/>
    </Pressable>:null}
  </View>;
}

export function EmptyState({title,description,icon="sparkles-outline",action,onPress}:{
  title:string;description:string;icon:React.ComponentProps<typeof Ionicons>["name"];
  action?:string;onPress?:()=>void;
}){
  return <View style={{backgroundColor:colors.card,borderColor:colors.border,
    borderWidth:1,borderRadius:layout.cardRadius,paddingHorizontal:layout.cardPadding,paddingVertical:space.pageEnd,alignItems:"center"}}>
    <View style={{height:64,width:64,borderRadius:22,alignItems:"center",justifyContent:"center",
      backgroundColor:colors.brandSoft,marginBottom:18}}>
      <Ionicons name={icon} size={30} color={colors.brand}/>
    </View>
    <Text style={{fontSize:18,fontWeight:"800",letterSpacing:-0.3,
      color:colors.ink,textAlign:"center"}}>{title}</Text>
    <Text style={{fontSize:13,lineHeight:21,color:colors.muted,textAlign:"center",
      marginTop:8,maxWidth:295}}>{description}</Text>
    {action&&onPress?<Pressable onPress={onPress} accessibilityRole="button"
      style={{minHeight:44,marginTop:18,flexDirection:"row",alignItems:"center",gap:6}}>
      <Text style={{color:colors.brand,fontWeight:"800",fontSize:13}}>{action}</Text>
      <Ionicons name="arrow-forward" color={colors.brand} size={15}/>
    </Pressable>:null}
  </View>;
}

/** Readable age gate that always navigates to the Profile verification entry point. */
export function GateCard({title,description,onPress}:{
  title:string;description:string;onPress:()=>void;
}){
  return <View style={{borderRadius:layout.cardRadius,borderWidth:1,borderColor:"#E5D9F8",
    backgroundColor:colors.brandPale,padding:layout.cardPadding,marginBottom:layout.cardGap}}>
    <View style={{height:46,width:46,borderRadius:15,alignItems:"center",justifyContent:"center",
      backgroundColor:colors.card,marginBottom:15}}>
      <Ionicons name="shield-checkmark-outline" color={colors.brand} size={24}/>
    </View>
    <Text style={{fontSize:18,fontWeight:"800",letterSpacing:-.45,color:colors.ink}}>{title}</Text>
    <Text style={{fontSize:13,color:colors.muted,lineHeight:21,marginTop:8,marginBottom:17}}>
      {description}
    </Text>
    <Pressable accessibilityRole="button" onPress={onPress}
      style={{backgroundColor:colors.brand,borderRadius:layout.controlRadius,minHeight:layout.controlHeight,paddingHorizontal:space.lg,paddingVertical:space.md,
        alignItems:"center",justifyContent:"center",flexDirection:"row",gap:8}}>
      <Text style={{fontSize:14,color:"#FFFFFF",fontWeight:"800",textAlign:"center",flexShrink:1}}>Go to my profile</Text>
      <Ionicons name="arrow-forward" size={16} color="#FFFFFF"/>
    </Pressable>
  </View>;
}
