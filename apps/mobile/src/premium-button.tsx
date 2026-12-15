import type { ComponentProps } from "react";
import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { lovableColors, useLovableFonts } from "./lovable-design";
import { layout } from "./theme";

export type ButtonIcon=ComponentProps<typeof Ionicons>["name"];
export function PremiumButton({label,onPress,secondary=false,disabled=false,compact=false,large=false,icon,rightIcon,shadow=false}:{
  label:string;onPress:()=>void;secondary?:boolean;disabled?:boolean;compact?:boolean;large?:boolean;icon?:ButtonIcon;rightIcon?:ButtonIcon;shadow?:boolean;
}){
  const fonts=useLovableFonts();
  const ink=secondary?lovableColors.secondaryInk:"#FFFFFF";
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{disabled}}
    disabled={disabled} onPress={onPress}
    style={({pressed})=>({
      alignSelf:compact?"center":"stretch",maxWidth:"100%",minWidth:compact?120:undefined,
      minHeight:compact?layout.tapHeight:large?56:48,
      borderRadius:compact?16:large?18:16,
      backgroundColor:secondary?lovableColors.secondary:lovableColors.primary,
      borderWidth:secondary?1:0,borderColor:lovableColors.border,
      paddingHorizontal:compact?16:large?24:20,paddingVertical:10,
      alignItems:"center",justifyContent:"center",
      opacity:disabled?.45:pressed?.88:1,transform:[{scale:pressed&&!disabled?.975:1}],
      ...(shadow&&!secondary&&!disabled?{shadowColor:lovableColors.ink,shadowOpacity:.18,shadowRadius:12,shadowOffset:{width:0,height:7},elevation:4}:{}),
    })}>
    <View style={{flexDirection:"row",alignItems:"center",justifyContent:"center",gap:8,maxWidth:"100%"}}>
      {icon?<Ionicons name={icon} size={17} color={ink}/>:null}
      <Text style={{fontFamily:fonts.body,fontSize:compact?13:14,fontWeight:"800",color:ink,textAlign:"center",flexShrink:1,includeFontPadding:true}}>{label}</Text>
      {rightIcon?<Ionicons name={rightIcon} size={18} color={ink}/>:null}
    </View>
  </Pressable>;
}
