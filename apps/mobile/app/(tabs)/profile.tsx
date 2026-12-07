import { useCallback, useState } from "react";
import { Alert, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import * as ImagePicker from "expo-image-picker";
import { router, useFocusEffect } from "expo-router";
import { getVerificationStatus, type VerificationStatus } from "@/verification";
import { Eyebrow, Heading, Paper, Screen, SectionHeading } from "@/ui";
import { colors } from "@/theme";
import { Action, MessageBox } from "@/native-cards";
import { currentUserId,signOut } from "@/phone-login";
import { changeDisplayName,currentAvatarUri,loadPublicProfile,persistProfilePhoto,
  removeLocalProfilePhoto,removeSyncedPhoto,syncProfilePhoto,type PublicProfile } from "@/profile-photo";
import { PersonAvatar } from "@/person-avatar";

export default function ProfileScreen(){
  const [verification,setVerification]=useState<VerificationStatus|null>(null);
  const [profile,setProfile]=useState<PublicProfile|null>(null);
  const [name,setName]=useState("");
  const [avatar,setAvatar]=useState<string|null>(null);
  const [currentId,setCurrentId]=useState<string|null>(null);
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState<string|null>(null);
  useFocusEffect(useCallback(()=>{
    void currentUserId().then(setCurrentId);
    void currentAvatarUri().then(setAvatar);
    void getVerificationStatus().then(setVerification).catch(()=>setVerification(null));
    void loadPublicProfile().then(data=>{
      setProfile(data);setName(data.displayName);
    }).catch(()=>setProfile(null));
  },[]));
  async function chooseAvatar(){
    const permission=await ImagePicker.requestMediaLibraryPermissionsAsync();
    if(!permission.granted){Alert.alert("Permission needed","Allow access to choose a profile photo.");return;}
    const picked=await ImagePicker.launchImageLibraryAsync({
      mediaTypes:["images"],allowsEditing:true,aspect:[1,1],quality:0.85,exif:false,
    });
    if(picked.canceled||!picked.assets[0])return;
    setBusy(true);setNotice(null);
    try{
      const saved=await persistProfilePhoto(picked.assets[0].uri);
      setAvatar(saved);
      try{
        await syncProfilePhoto(saved);
        setNotice("Photo saved! Other members can see it on your sessions.");
      }catch{
        setNotice("Photo saved on this phone. It'll appear to others when profile sync is connected.");
      }
    }catch(e){Alert.alert("Couldn't save photo",e instanceof Error?e.message:"Please choose another photo.");}
    finally{setBusy(false);}
  }
  async function removePhoto(){
    setBusy(true);
    try{
      await removeLocalProfilePhoto();
      setAvatar(null);
      await removeSyncedPhoto().catch(()=>{});
      setNotice("Profile photo removed from this phone.");
    }finally{setBusy(false);}
  }
  async function saveName(){
    setBusy(true);
    try{
      await changeDisplayName(name);
      setNotice("Your name has been updated.");
    }catch(e){Alert.alert("Couldn't save name",e instanceof Error?e.message:"Try again.");}
    finally{setBusy(false);}
  }
  const approved=verification?.verified===true;
  const pending=verification?.status==="pending";
  return <Screen><ScrollView showsVerticalScrollIndicator={false}
    contentContainerStyle={{paddingBottom:55}}>
    <Eyebrow>YOUR SPACE</Eyebrow>
    <Heading title="My profile" subtitle="Your identity, your plans, your Tokea experience."/>
    {!currentId?<Paper>
      <Text style={{color:colors.ink,fontSize:17,fontWeight:"800",marginBottom:8}}>Welcome to Tokea</Text>
      <Text style={{color:colors.muted,marginBottom:15}}>Sign in to keep your profile and requests in one place.</Text>
      <Action label="Sign in with phone" onPress={()=>router.push("/sign-in")}/>
    </Paper>:<>
      <Paper>
        <View style={{alignItems:"center",gap:6,marginBottom:20,paddingTop:7}}>
          <View style={{borderWidth:4,borderColor:colors.brandSoft,borderRadius:70,
            padding:5,marginBottom:5}}>
            <PersonAvatar userId={currentId} name={name||"You"}
              hasPhoto={profile?.hasPhoto??false} photoVersion={profile?.photoVersion}
              localUri={avatar} size={94}/>
          </View>
          <Text style={{color:colors.ink,fontSize:22,fontWeight:"800",letterSpacing:-.55}}>
            {name||"Your name"}
          </Text>
          <Text style={{color:colors.muted,fontSize:12}}>Your public Tokea profile</Text>
        </View>
        <Action secondary label={busy?"Saving photo…":"Change profile photo"}
          disabled={busy} onPress={()=>void chooseAvatar()}/>
        {avatar?<View style={{marginTop:9}}>
          <Action secondary label="Remove photo" disabled={busy} onPress={()=>void removePhoto()}/>
        </View>:null}
        <Text style={{color:colors.subtle,fontSize:11,lineHeight:18,marginTop:11}}>
          Your public profile photo is separate from your private age-verification images.
        </Text>
        <View style={{height:1,backgroundColor:colors.border,marginVertical:22}}/>
        <Text style={{color:colors.ink,fontSize:13,fontWeight:"800",marginBottom:9}}>
          Display name
        </Text>
        <TextInput value={name} onChangeText={setName} maxLength={60}
          accessibilityLabel="Display name" placeholder="How should people call you?"
          placeholderTextColor={colors.subtle}
          style={{minHeight:50,paddingHorizontal:15,borderWidth:1,borderColor:colors.borderStrong,
            borderRadius:14,color:colors.ink,backgroundColor:colors.card,marginBottom:12}}/>
        <Action label="Save changes" disabled={busy||name.trim().length<2}
          onPress={()=>void saveName()}/>
        {notice?<View style={{marginTop:13}}><MessageBox text={notice}/></View>:null}
      </Paper>

      <SectionHeading title="Verification & safety" caption="Keep meetups safe for everyone"/>
      <View style={{borderRadius:22,borderWidth:1,borderColor:approved?"#D6EEDF":"#E5D9F9",
        backgroundColor:approved?colors.successSoft:colors.brandPale,
        padding:19,marginBottom:17}}>
        <View style={{flexDirection:"row",alignItems:"center",gap:12}}>
          <View style={{width:46,height:46,borderRadius:14,alignItems:"center",justifyContent:"center",
            backgroundColor:colors.card}}>
            <Ionicons name={approved?"shield-checkmark":"shield-outline"}
              size={24} color={approved?colors.success:colors.brand}/>
          </View>
          <View style={{flex:1}}>
            <Text style={{fontWeight:"800",color:colors.ink,fontSize:16}}>
              {approved?"You're age verified":pending?"Verification in progress":"Verify your age"}
            </Text>
            <Text style={{color:approved?colors.success:colors.brand,fontSize:11,
              fontWeight:"700",marginTop:4}}>
              {approved?"Approved for hosting and joining":pending?"Pending manual review":"Required to host or join"}
            </Text>
          </View>
        </View>
        <Text style={{fontSize:13,lineHeight:21,color:colors.muted,marginTop:15,marginBottom:17}}>
          {approved?"You can now host and join drinks. Thanks for keeping Tokea safe.":
            pending?"Our team is reviewing your submission. You can continue browsing while you wait.":
            verification?.status==="declined"?
              "Your previous submission wasn't approved. You can try again with clearer photos.":
              "A quick manual check of your ID and selfie unlocks hosting and joining."}
        </Text>
        <Action label={approved?"View verification status":
          pending?"Check review progress":"Verify my age"} onPress={()=>router.push("/verification")}/>
      </View>

      <SectionHeading title="Preferences" caption="Privacy and account settings"/>
      <Paper>
        <Pressable accessibilityRole="button" onPress={()=>router.push("/notifications")}
          style={{flexDirection:"row",alignItems:"center",minHeight:50,gap:12}}>
          <Ionicons name="notifications-outline" color={colors.brand} size={21}/>
          <Text style={{color:colors.ink,fontWeight:"700",fontSize:14,flex:1}}>
            In-app notifications
          </Text>
          <Ionicons name="chevron-forward" color={colors.subtle} size={18}/>
        </Pressable>
        <View style={{height:1,backgroundColor:colors.border,marginVertical:7}}/>
        <Pressable accessibilityRole="button" onPress={()=>router.push("/privacy")}
          style={{flexDirection:"row",alignItems:"center",minHeight:50,gap:12}}>
          <Ionicons name="lock-closed-outline" color={colors.brand} size={21}/>
          <Text style={{color:colors.ink,fontWeight:"700",fontSize:14,flex:1}}>Privacy policy</Text>
          <Ionicons name="chevron-forward" color={colors.subtle} size={18}/>
        </Pressable>
      </Paper>

      <Pressable accessibilityRole="button" onPress={()=>Alert.alert("Sign out of Tokea?",
        "Your profile photo stays saved on this phone for when you sign back in.",[
          {text:"Cancel",style:"cancel"},
          {text:"Sign out",style:"destructive",onPress:()=>void signOut().then(()=>router.replace("/welcome"))},
        ])}
        style={{flexDirection:"row",alignItems:"center",justifyContent:"center",
          minHeight:51,gap:9,borderRadius:15,backgroundColor:colors.card,borderWidth:1,
          borderColor:colors.border}}>
        <Ionicons name="log-out-outline" size={19} color={colors.danger}/>
        <Text style={{color:colors.danger,fontWeight:"800",fontSize:13}}>Sign out</Text>
      </Pressable>
    </>}
    <Text style={{color:colors.subtle,textAlign:"center",
      fontSize:11,marginTop:20}}>For adults 18+ only</Text>
  </ScrollView></Screen>;
}
