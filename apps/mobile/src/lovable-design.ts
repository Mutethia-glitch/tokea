import { useFonts } from "expo-font";
import { Platform } from "react-native";
import { LOCAL_WELCOME } from "./kenya-local";

/** Source: Tokea Mobile UI Concept, Lovable routes/index.tsx, routes/session.$id_.join.tsx and styles.css. */
export const lovableColors={
  primary:"#7444D8",ink:"#291A43",card:"#FFFFFF",muted:"#706D78",
  lilac:"#F1EBFC",border:"#DAD1E9",secondary:"#EFE9FA",secondaryInk:"#52349A",
} as const;
export const WELCOME_HERO=LOCAL_WELCOME??"https://images.pexels.com/photos/33523254/pexels-photo-33523254.jpeg?cs=srgb&dl=pexels-1dera-33523254.jpg&fm=jpg";
const fonts={
  TokeaInstrumentSerif:require("../assets/InstrumentSerif-Regular.ttf"),
  TokeaManrope:require("../assets/Manrope.ttf"),
};
export function useLovableFonts(){
  const [loaded]=useFonts(fonts);
  return {display:loaded?"TokeaInstrumentSerif":Platform.OS==="ios"?"Georgia":"serif",body:loaded?"TokeaManrope":Platform.OS==="ios"?"System":"sans-serif"};
}
