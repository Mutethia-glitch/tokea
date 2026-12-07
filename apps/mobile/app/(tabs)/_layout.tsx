import { Tabs } from "expo-router";
import { View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { colors } from "@/theme";

type IconName=React.ComponentProps<typeof Ionicons>["name"];
const TabIcon=({name,active}:{name:IconName;active:boolean})=>
  <View style={{height:35,width:48,alignItems:"center",justifyContent:"center",
    borderRadius:15,backgroundColor:active?colors.brandSoft:"transparent"}}>
    <Ionicons name={name} color={active?colors.brand:colors.subtle} size={22}/>
  </View>;

export default function TokeaTabs(){
  return <Tabs screenOptions={{
    tabBarActiveTintColor:colors.brand,
    tabBarInactiveTintColor:colors.muted,
    tabBarStyle:{backgroundColor:colors.card,borderTopColor:colors.border,
      borderTopWidth:1,height:73,paddingBottom:9,paddingTop:8},
    tabBarLabelStyle:{fontSize:10,fontWeight:"750",marginTop:1,letterSpacing:.1},
    tabBarItemStyle:{paddingTop:1},
    headerShown:false,
  }}>
    <Tabs.Screen name="index" options={{title:"Discover",tabBarIcon:({focused})=><TabIcon name={focused?"compass":"compass-outline"} active={focused}/>}}/>
    <Tabs.Screen name="requests" options={{title:"Requests",tabBarIcon:({focused})=><TabIcon name={focused?"ticket":"ticket-outline"} active={focused}/>}}/>
    <Tabs.Screen name="chats" options={{title:"Chats",tabBarIcon:({focused})=><TabIcon name={focused?"chatbubbles":"chatbubbles-outline"} active={focused}/>}}/>
    <Tabs.Screen name="profile" options={{title:"Profile",tabBarIcon:({focused})=><TabIcon name={focused?"person-circle":"person-circle-outline"} active={focused}/>}}/>
  </Tabs>;
}
