import { useFonts } from "expo-font";
import { Platform } from "react-native";

/** Source: Tokea Mobile UI Concept, Lovable routes/index.tsx, routes/session.$id_.join.tsx and styles.css. */
export const lovableColors={
  primary:"#7444D8",ink:"#291A43",card:"#FFFFFF",muted:"#706D78",
  lilac:"#F1EBFC",border:"#DAD1E9",secondary:"#EFE9FA",secondaryInk:"#52349A",
} as const;
export const WELCOME_HERO="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=88";
const fonts={
  TokeaInstrumentSerif:require("../assets/InstrumentSerif-Regular.ttf"),
  TokeaManrope:require("../assets/Manrope.ttf"),
};
export function useLovableFonts(){
  const [loaded]=useFonts(fonts);
  return {display:loaded?"TokeaInstrumentSerif":Platform.OS==="ios"?"Georgia":"serif",body:loaded?"TokeaManrope":Platform.OS==="ios"?"System":"sans-serif"};
}
