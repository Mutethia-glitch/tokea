import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, ImageBackground, Linking, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router, useFocusEffect } from "expo-router";
import { getVerificationStatus } from "@/verification";
import { getAccessToken } from "@/api";
import { Eyebrow, Heading, Paper, Screen } from "@/ui";
import { colors } from "@/theme";
import { getDrinkBanner } from "@/drink-photos";
import { kenyaTime, todayMeetupStart, durationLabel } from "@/meetup-time";
import { searchPublicPlaces } from "@/device-location";
import { Action, Pill, BannerCredit } from "@/native-cards";
import { CATEGORIES, publishSession, type Category, type MappedPlace } from "@/sessions";

const inputStyle={minHeight:51,borderWidth:1,borderColor:colors.borderStrong,borderRadius:14,
  backgroundColor:colors.card,paddingHorizontal:15,paddingVertical:10,color:colors.ink,fontSize:15} as const;
const featuredDrinks:Category[]=["Coffee","Beer","Wine","Cocktails","Muratina","Tea"];

export default function HostScreen(){
  const [allowed,setAllowed]=useState(false);
  const [gateError,setGateError]=useState(false);
  const [gateRetry,setGateRetry]=useState(0);
  useFocusEffect(useCallback(()=>{
    let active=true;
    setAllowed(false);setGateError(false);
    void (async()=>{
      try{
        const token=await getAccessToken();
        if(!active)return;
        if(!token){router.replace("/welcome");return;}
        const verification=await getVerificationStatus();
        if(!active)return;
        if(!verification.verified){router.replace("/verification");return;}
        setAllowed(true);
      }catch{if(active)setGateError(true);}
    })();
    return ()=>{active=false;};
  },[gateRetry]));
  const [title,setTitle]=useState("");
  const [category,setCategory]=useState<Category>("Coffee");
  const [bio,setBio]=useState("");
  const [neighbourhood,setNeighbourhood]=useState("");
  const [query,setQuery]=useState("");
  const [matches,setMatches]=useState<MappedPlace[]>([]);
  const [venue,setVenue]=useState<MappedPlace|null>(null);
  const [locating,setLocating]=useState(false);
  const [areaMessage,setAreaMessage]=useState("");
  const [guestCapacity,setGuestCapacity]=useState(3);
  const [time,setTime]=useState(()=>kenyaTime(new Date()));
  const [duration,setDuration]=useState(60);
  const [busy,setBusy]=useState(false);
  const [allDrinks,setAllDrinks]=useState(false);

  async function searchPlaces(){
    setLocating(true);setMatches([]);setAreaMessage("");
    try{
      const found=await searchPublicPlaces(query);
      setMatches(found);
      if(!found.length)setAreaMessage("No matching place. Include its town or neighbourhood, or choose a pin in Maps and enter coordinates below.");
    }catch(e){setAreaMessage(e instanceof Error?e.message:"Place search unavailable.");}
    finally{setLocating(false);}
  }
  function choosePlace(p:MappedPlace){
    setVenue(p);setNeighbourhood(p.areaLabel);setMatches([]);setAreaMessage("");
  }
  const [manualLat,setManualLat]=useState("");
  const [manualLon,setManualLon]=useState("");
  function addMapPin(){
    const latitude=Number(manualLat),longitude=Number(manualLon);
    if(!manualLat.trim()||!manualLon.trim()||!Number.isFinite(latitude)||!Number.isFinite(longitude)||latitude< -5||latitude>5.5||longitude<33.5||longitude>42.5||query.trim().length<2){
      Alert.alert("Check pin","Enter the public venue name and latitude/longitude in Kenya.");return;
    }
    choosePlace({name:query.trim(),latitude,longitude,areaLabel:"",matchLabel:"Map pin"});
  }
  async function publish(){
    if(!allowed||!venue||neighbourhood.trim().length<2)return;
    const start=todayMeetupStart(time);
    if(!start){Alert.alert("Choose a time today","Choose the current or a later time today in Kenya (EAT).");return;}
    const end=new Date(start.getTime()+duration*60_000);
    setBusy(true);
    try{
      const created=await publishSession({
        title:title.trim(),bio:bio.trim(),category,neighbourhood:neighbourhood.trim(),guestCapacity,
        startsAt:start.toISOString(),endsAt:end.toISOString(),
        area:{latitude:venue.latitude,longitude:venue.longitude},venue:{name:venue.name,latitude:venue.latitude,longitude:venue.longitude},
      });
      router.replace({pathname:"/session/[id]",params:{id:created.id}});
    }catch(e){Alert.alert("Couldn't create session",
      e instanceof Error?e.message:"Try again.");}
    finally{setBusy(false);}
  }
  const drinks=allDrinks?CATEGORIES:featuredDrinks;
  const step=(number:string,text:string)=><View style={{flexDirection:"row",
    alignItems:"center",gap:10,marginBottom:17}}>
    <View style={{height:31,width:31,borderRadius:10,backgroundColor:colors.brandSoft,
      alignItems:"center",justifyContent:"center"}}>
      <Text style={{fontSize:11,color:colors.brand,fontWeight:"800"}}>{number}</Text>
    </View>
    <Text style={{fontSize:17,fontWeight:"800",letterSpacing:-.3,color:colors.ink}}>{text}</Text>
  </View>;
  if(!allowed)return <Screen>
    <View style={{gap:16,paddingTop:28}}>
      {gateError?<><Text style={{color:colors.muted}}>Unable to check your age verification. Please try again.</Text>
        <Action label="Try again" onPress={()=>setGateRetry(v=>v+1)}/></>:
        <ActivityIndicator color={colors.brand}/>}
      <Action secondary label="Back" onPress={()=>router.canGoBack()?router.back():router.replace("/(tabs)")}/>
    </View>
  </Screen>;
  return <Screen><ScrollView scrollsChildToFocus={false} removeClippedSubviews={false} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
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
      <Text style={{color:colors.ink,fontWeight:"700",marginBottom:8,fontSize:13}}>About this meetup (optional)</Text>
      <TextInput accessibilityLabel="Meetup bio" value={bio} onChangeText={setBio} multiline maxLength={240}
        placeholder="Down to hang out with new buddies…" placeholderTextColor={colors.subtle}
        style={[inputStyle,{minHeight:85,textAlignVertical:"top"}]}/>
      <Text style={{fontSize:11,color:colors.subtle,marginTop:5,marginBottom:18,textAlign:"right"}}>{bio.length}/240</Text>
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
        <BannerCredit category={category}/>
        <Text style={{fontSize:11,color:colors.muted,marginTop:9,lineHeight:18}}>
          This photo changes with your drink category and appears on your post in Discover.
        </Text>
      </View>
    </Paper>

    <Paper>
      {step("02","Where & with whom?")}
      <Text style={{color:colors.ink,fontWeight:"700",fontSize:13,marginBottom:6}}>Search for a public meeting place</Text>
      <Text style={{color:colors.muted,fontSize:12,lineHeight:18,marginBottom:13}}>Only the general area appears on your post. The exact public venue pin stays private until you send it to confirmed guests.</Text>
      <TextInput accessibilityLabel="Search public place" style={inputStyle} value={query} maxLength={120}
        onChangeText={v=>{setQuery(v);setVenue(null);setMatches([]);}} placeholder="e.g. a café in Westlands" placeholderTextColor={colors.subtle}/>
      <View style={{gap:8,marginVertical:10}}>
        <Action label={locating?"Searching…":"Search places"} disabled={locating||query.trim().length<2} onPress={()=>void searchPlaces()}/>
        {matches.map((p,i)=><Pressable key={i} accessibilityRole="button" onPress={()=>choosePlace(p)}
          style={{padding:14,borderWidth:1,borderColor:colors.border,borderRadius:14}}>
          <Text style={{fontWeight:"700",color:colors.ink}}>{p.matchLabel}</Text>
          <Text style={{color:colors.muted,fontSize:12,marginTop:4}}>{p.areaLabel||"Confirm general area"}</Text>
        </Pressable>)}
        {areaMessage?<Text style={{fontSize:12,color:colors.muted}}>{areaMessage}</Text>:null}
        <Action secondary label="Search in Maps" disabled={query.trim().length<2} onPress={()=>void Linking.openURL("https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(query+", Kenya")).catch(()=>Alert.alert("Maps unavailable"))}/>
        {!venue?<View style={{gap:8}}>
          <Text style={{fontSize:12,color:colors.muted}}>If a place is missing, copy its latitude and longitude from Maps.</Text>
          <View style={{flexDirection:"row",gap:8}}>
            <TextInput accessibilityLabel="Latitude" value={manualLat} onChangeText={setManualLat} placeholder="Latitude" style={[inputStyle,{flex:1}]} keyboardType="numbers-and-punctuation"/>
            <TextInput accessibilityLabel="Longitude" value={manualLon} onChangeText={setManualLon} placeholder="Longitude" style={[inputStyle,{flex:1}]} keyboardType="numbers-and-punctuation"/>
          </View>
          <Action secondary label="Add place +" onPress={addMapPin}/>
        </View>:null}
        {venue?<View style={{gap:8,padding:14,borderRadius:14,backgroundColor:colors.brandPale}}>
          <Text style={{fontWeight:"800",color:colors.ink}}>{venue.name}</Text>
          <Action secondary label="Check selected pin on Maps" onPress={()=>void Linking.openURL("https://www.google.com/maps/search/?api=1&query="+venue.latitude+","+venue.longitude).catch(()=>Alert.alert("Maps unavailable"))}/>
          <Text style={{fontSize:12,color:colors.muted}}>General area visible on Discover (not the venue name)</Text>
          <TextInput accessibilityLabel="Public neighbourhood" value={neighbourhood} onChangeText={setNeighbourhood} maxLength={80} placeholder="e.g. Westlands" style={inputStyle}/>
        </View>:null}
      </View>
      <Text style={{color:colors.ink,fontWeight:"700",fontSize:13,marginBottom:11}}>
        How many guests can join?
      </Text>
      <ScrollView scrollsChildToFocus={false} removeClippedSubviews={false} keyboardShouldPersistTaps="handled" horizontal showsHorizontalScrollIndicator={false}
        contentContainerStyle={{paddingBottom:5}}>
        {[1,2,3,4,6,10].map(n=><Pill key={n}
          selected={guestCapacity===n} onPress={()=>setGuestCapacity(n)}>{String(n)}</Pill>)}
      </ScrollView>
    </Paper>

    <Paper>
      {step("03","Pick a time")}
      <Text style={{color:colors.ink,fontWeight:"700",fontSize:13,marginBottom:10}}>Meeting time today (EAT · 24-hour)</Text>
      <TextInput accessibilityLabel="Meeting time today" style={[inputStyle,{marginBottom:20}]} value={time}
        placeholder="19:00" onChangeText={setTime} autoCapitalize="none" maxLength={5}/>
      <Text style={{color:colors.ink,fontWeight:"700",fontSize:13,marginBottom:11}}>How long is the meetup?</Text>
      <View style={{flexDirection:"row",flexWrap:"wrap",rowGap:9}}>
        {[30,60,90,120,180,240].map(minutes=><Pill key={minutes} selected={duration===minutes}
          onPress={()=>setDuration(minutes)}>{durationLabel(minutes)}</Pill>)}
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
    <Action label={busy?"Publishing…":"Publish meetup"} disabled={busy||locating||!venue||neighbourhood.trim().length<2||title.trim().length<4}
      onPress={()=>void publish()}/>
  </ScrollView></Screen>;
}
