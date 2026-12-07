import { useState } from "react";
import { Alert, ImageBackground, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import { Eyebrow, Heading, Paper, Screen } from "@/ui";
import { colors } from "@/theme";
import { getDrinkBanner } from "@/drink-photos";
import { Action, Pill } from "@/native-cards";
import { CATEGORIES, NEIGHBOURHOODS, publishSession, type Category, type Neighbourhood } from "@/sessions";

const inputStyle={minHeight:51,borderWidth:1,borderColor:colors.borderStrong,borderRadius:14,
  backgroundColor:colors.card,paddingHorizontal:15,paddingVertical:10,color:colors.ink,fontSize:15} as const;
const makeDate=(days=1)=>{
  const d=new Date(Date.now()+days*86_400_000);
  return String(d.getFullYear())+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
};
const featuredDrinks:Category[]=["Coffee","Beer","Wine","Cocktails","Muratina","Tea"];

export default function HostScreen(){
  const [title,setTitle]=useState("");
  const [category,setCategory]=useState<Category>("Coffee");
  const [neighbourhood,setNeighbourhood]=useState<Neighbourhood>("Westlands");
  const [guestCapacity,setGuestCapacity]=useState(3);
  const [date,setDate]=useState(makeDate());
  const [time,setTime]=useState("19:00");
  const [duration,setDuration]=useState(2);
  const [busy,setBusy]=useState(false);
  const [allDrinks,setAllDrinks]=useState(false);
  const [allAreas,setAllAreas]=useState(false);

  async function publish(){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)){
      Alert.alert("Check the date and time","Use YYYY-MM-DD and 24-hour HH:MM.");return;
    }
    const start=new Date(date+"T"+time+":00");
    if(Number.isNaN(start.getTime())||start.getFullYear()!==Number(date.slice(0,4))||
      start.getMonth()+1!==Number(date.slice(5,7))||start.getDate()!==Number(date.slice(8,10))){
      Alert.alert("Invalid date","Choose a real calendar date.");return;
    }
    const end=new Date(start.getTime()+duration*60*60*1000);
    setBusy(true);
    try{
      const created=await publishSession({
        title:title.trim(),category,neighbourhood,guestCapacity,
        startsAt:start.toISOString(),endsAt:end.toISOString(),
      });
      router.replace({pathname:"/session/[id]",params:{id:created.id}});
    }catch(e){Alert.alert("Couldn't create session",
      e instanceof Error?e.message:"Try again.");}
    finally{setBusy(false);}
  }
  const drinks=allDrinks?CATEGORIES:featuredDrinks;
  const areas=allAreas?NEIGHBOURHOODS:NEIGHBOURHOODS.slice(0,6);
  const step=(number:string,text:string)=><View style={{flexDirection:"row",
    alignItems:"center",gap:10,marginBottom:17}}>
    <View style={{height:31,width:31,borderRadius:10,backgroundColor:colors.brandSoft,
      alignItems:"center",justifyContent:"center"}}>
      <Text style={{fontSize:11,color:colors.brand,fontWeight:"800"}}>{number}</Text>
    </View>
    <Text style={{fontSize:17,fontWeight:"800",letterSpacing:-.3,color:colors.ink}}>{text}</Text>
  </View>;
  return <Screen><ScrollView showsVerticalScrollIndicator={false}
    contentContainerStyle={{paddingBottom:65}}>
    <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={()=>router.back()}
      style={{width:47,height:47,borderRadius:15,backgroundColor:colors.card,
        borderWidth:1,borderColor:colors.border,alignItems:"center",justifyContent:"center",
        marginBottom:25}}>
      <Ionicons name="arrow-back" color={colors.ink} size={21}/>
    </Pressable>
    <Eyebrow>START SOMETHING GOOD</Eyebrow>
    <Heading title="Host a drink" subtitle="Your plan, your people. Meet at a public place and make it memorable."/>

    <Paper>
      {step("01","What's the plan?")}
      <Text style={{color:colors.ink,fontWeight:"700",marginBottom:9,fontSize:13}}>Give your meetup a name</Text>
      <TextInput accessibilityLabel="Session title" value={title} maxLength={140}
        onChangeText={setTitle} placeholder="After-work coffee and a good chat"
        placeholderTextColor={colors.subtle} style={[inputStyle,{marginBottom:20}]}/>
      <Text style={{color:colors.ink,fontWeight:"700",marginBottom:12,fontSize:13}}>Choose your drink</Text>
      <View style={{flexDirection:"row",flexWrap:"wrap",rowGap:9,marginBottom:9}}>
        {drinks.map(c=><Pill key={c} selected={category===c} onPress={()=>setCategory(c)}>{c}</Pill>)}
      </View>
      <Pressable accessibilityRole="button" onPress={()=>setAllDrinks(v=>!v)}
        style={{minHeight:40,flexDirection:"row",alignItems:"center",gap:5}}>
        <Text style={{fontWeight:"800",fontSize:12,color:colors.brand}}>
          {allDrinks?"Show fewer drinks":"See all drink options"}
        </Text>
        <Ionicons name={allDrinks?"chevron-up":"chevron-down"} color={colors.brand} size={15}/>
      </Pressable>
      <View style={{marginTop:14}}>
        <View style={{flexDirection:"row",justifyContent:"space-between",
          alignItems:"center",marginBottom:9}}>
          <Text style={{color:colors.brand,fontSize:10,fontWeight:"800",
            letterSpacing:1.3}}>YOUR MEETUP BANNER</Text>
          <Text style={{color:colors.muted,fontSize:11}}>Auto-selected</Text>
        </View>
        <ImageBackground key={category}
          accessibilityLabel={category+" meetup banner preview"}
          source={{uri:getDrinkBanner(category)}}
          resizeMode="cover"
          imageStyle={{borderRadius:17}}
          style={{height:170,borderRadius:17,overflow:"hidden",
            backgroundColor:colors.brandSoft,justifyContent:"flex-end"}}>
          <View style={{padding:15,backgroundColor:"rgba(32,24,49,.63)"}}>
            <Text style={{color:"#E8DBFF",fontSize:10,fontWeight:"800",
              letterSpacing:1.2,marginBottom:4}}>{category.toUpperCase()} MEETUP</Text>
            <Text numberOfLines={2} style={{color:"#FFFFFF",fontWeight:"800",
              fontSize:17,lineHeight:22}}>{title.trim()||"Your next great meetup"}</Text>
          </View>
        </ImageBackground>
        <Text style={{fontSize:11,color:colors.muted,marginTop:9,lineHeight:18}}>
          This photo changes with your drink category and appears on your post in Discover.
        </Text>
      </View>
    </Paper>

    <Paper>
      {step("02","Where & with whom?")}
      <Text style={{color:colors.ink,fontWeight:"700",fontSize:13,marginBottom:6}}>Neighbourhood</Text>
      <Text style={{color:colors.muted,fontSize:12,lineHeight:18,marginBottom:13}}>
        Share a general area for now, never a private address.
      </Text>
      <View style={{flexDirection:"row",flexWrap:"wrap",rowGap:9,marginBottom:9}}>
        {areas.map(n=><Pill key={n} selected={neighbourhood===n}
          onPress={()=>setNeighbourhood(n)}>{n}</Pill>)}
      </View>
      <Pressable accessibilityRole="button" onPress={()=>setAllAreas(v=>!v)}
        style={{minHeight:42,flexDirection:"row",alignItems:"center",gap:5,marginBottom:14}}>
        <Text style={{fontWeight:"800",fontSize:12,color:colors.brand}}>
          {allAreas?"Show fewer areas":"Show all neighbourhoods"}
        </Text>
        <Ionicons name={allAreas?"chevron-up":"chevron-down"} color={colors.brand} size={15}/>
      </Pressable>
      <Text style={{color:colors.ink,fontWeight:"700",fontSize:13,marginBottom:11}}>
        How many guests can join?
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        contentContainerStyle={{paddingBottom:5}}>
        {[1,2,3,4,6,10].map(n=><Pill key={n}
          selected={guestCapacity===n} onPress={()=>setGuestCapacity(n)}>{String(n)}</Pill>)}
      </ScrollView>
    </Paper>

    <Paper>
      {step("03","Pick a time")}
      <Text style={{color:colors.ink,fontWeight:"700",fontSize:13,marginBottom:10}}>
        When should everyone meet?
      </Text>
      <View style={{flexDirection:"row",marginBottom:15}}>
        {[{label:"Tomorrow",days:1},{label:"In 2 days",days:2},{label:"In 3 days",days:3}].map(opt=>
          <Pill key={opt.days} selected={date===makeDate(opt.days)}
            onPress={()=>setDate(makeDate(opt.days))}>{opt.label}</Pill>)}
      </View>
      <View style={{flexDirection:"row",gap:10,marginBottom:12}}>
        <View style={{flex:2}}>
          <Text style={{color:colors.muted,fontSize:11,marginBottom:7}}>DATE · YYYY-MM-DD</Text>
          <TextInput accessibilityLabel="Session date" style={inputStyle} value={date}
            placeholder="YYYY-MM-DD" onChangeText={setDate} autoCapitalize="none"/>
        </View>
        <View style={{flex:1}}>
          <Text style={{color:colors.muted,fontSize:11,marginBottom:7}}>TIME · 24-HOUR</Text>
          <TextInput accessibilityLabel="Start time" style={inputStyle} value={time}
            placeholder="19:00" onChangeText={setTime} autoCapitalize="none"/>
        </View>
      </View>
      <Text style={{color:colors.muted,fontSize:12,lineHeight:19,marginBottom:13}}>
        Times use your phone's local time zone.
      </Text>
      <View style={{flexDirection:"row",marginBottom:20}}>
        {["17:00","18:00","19:00","20:00"].map(t=>
          <Pill key={t} selected={time===t} onPress={()=>setTime(t)}>{t}</Pill>)}
      </View>
      <Text style={{color:colors.ink,fontWeight:"700",fontSize:13,marginBottom:11}}>
        How long is the meetup?
      </Text>
      <View style={{flexDirection:"row",flexWrap:"wrap",rowGap:9}}>
        {[1,2,3,4].map(h=><Pill key={h} selected={duration===h}
          onPress={()=>setDuration(h)}>{h+" hr"}</Pill>)}
      </View>
    </Paper>

    <View style={{padding:17,borderRadius:18,backgroundColor:colors.brandPale,
      borderColor:"#E5D9F9",borderWidth:1,marginBottom:18,
      flexDirection:"row",gap:11,alignItems:"flex-start"}}>
      <Ionicons name="shield-checkmark-outline" size={22} color={colors.brand}/>
      <Text style={{fontSize:12,color:colors.muted,lineHeight:21,flex:1}}>
        Meet in a safe public venue. Exact locations are shared privately with confirmed guests. For adults 18+ only.
      </Text>
    </View>
    <Action label={busy?"Publishing…":"Publish meetup"} disabled={busy||title.trim().length<4}
      onPress={()=>void publish()}/>
  </ScrollView></Screen>;
}
