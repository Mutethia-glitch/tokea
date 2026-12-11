import { Tabs, router } from "expo-router";
import { useRef } from "react";
import { Alert, View } from "react-native";
import { getAccessToken } from "@/api";
import { getVerificationStatus } from "@/verification";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { colors, space } from "@/theme";

type IconName=React.ComponentProps<typeof Ionicons>["name"];
const TabIcon=({name,active}:{name:IconName;active:boolean})=>
  <View style={{height:35,width:48,alignItems:"center",justifyContent:"center",
    borderRadius:15,backgroundColor:active?colors.brandSoft:"transparent"}}>
    <Ionicons name={name} color={active?colors.brand:colors.subtle} size={22}/>
  </View>;

export default function TokeaTabs(){
  const openingHost=useRef(false);
  async function openHost(){
    if(openingHost.current)return;
    openingHost.current=true;
    try{
      if(!await getAccessToken()){router.replace("/welcome");return;}
      const verification=await getVerificationStatus();
      router.push(verification.verified?"/host":"/verification");
    }catch{
      Alert.alert("Unable to open hosting","Could not check your verification status. Please try again.");
    }finally{openingHost.current=false;}
  }
  return <Tabs screenOptions={{
    tabBarActiveTintColor:colors.brand,
    tabBarInactiveTintColor:colors.muted,
    tabBarStyle:{backgroundColor:colors.card,borderTopColor:colors.border,
      borderTopWidth:1,minHeight:64,paddingTop:space.sm},
    tabBarLabelStyle:{fontSize:11,fontWeight:"700",marginTop:space.xs,letterSpacing:.1},
    tabBarItemStyle:{paddingHorizontal:space.xs},
    headerShown:false,
  }}>
    <Tabs.Screen name="index" options={{title:"Discover",tabBarIcon:({focused})=><TabIcon name={focused?"compass":"compass-outline"} active={focused}/>}}/>
    <Tabs.Screen name="requests" options={{title:"Requests",tabBarIcon:({focused})=><TabIcon name={focused?"ticket":"ticket-outline"} active={focused}/>}}/>
    <Tabs.Screen name="host-action" listeners={{tabPress:e=>{e.preventDefault();void openHost();}}}
      options={{title:"Host",tabBarAccessibilityLabel:"Host a drink",tabBarIcon:()=>(
        <View style={{height:35,width:44,borderRadius:15,backgroundColor:colors.brand,
          alignItems:"center",justifyContent:"center"}}>
          <Ionicons name="add" size={28} color="#FFFFFF"/>
        </View>
      )}}/>
    <Tabs.Screen name="chats" options={{title:"Chats",tabBarIcon:({focused})=><TabIcon name={focused?"chatbubbles":"chatbubbles-outline"} active={focused}/>}}/>
    <Tabs.Screen name="profile" options={{title:"Profile",tabBarIcon:({focused})=><TabIcon name={focused?"person-circle":"person-circle-outline"} active={focused}/>}}/>
  </Tabs>;
}
