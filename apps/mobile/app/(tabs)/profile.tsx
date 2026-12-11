import { useCallback, useState } from "react";
import { Alert, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import * as ImagePicker from "expo-image-picker";
import { router, useFocusEffect } from "expo-router";
import { getVerificationStatus, type VerificationStatus } from "@/verification";
import { Eyebrow, Heading, Paper, Screen, SectionHeading } from "@/ui";
import { colors, layout, space, fieldStyle } from "@/theme";
import { Action, MessageBox, VerifiedBadge } from "@/native-cards";
import { currentUserId,signOut } from "@/phone-login";
import { changeDisplayName,currentAvatarUri,loadPublicProfile,persistProfilePhoto,
  removeLocalProfilePhoto,removeSyncedPhoto,syncProfilePhoto,type PublicProfile } from "@/profile-photo";
import { PersonAvatar } from "@/person-avatar";
import { listMyMeetups,takeDownMeetup,type NativeSession } from "@/sessions";
import { meetupTimeLabel } from "@/meetup-time";

export default function ProfileScreen(){
  const [verification,setVerification]=useState<VerificationStatus|null>(null);
  const [profile,setProfile]=useState<PublicProfile|null>(null);
  const [name,setName]=useState("");
  const [avatar,setAvatar]=useState<string|null>(null);
  const [currentId,setCurrentId]=useState<string|null>(null);
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState<string|null>(null);
  const [syncFailed,setSyncFailed]=useState(false);
  const [meetups,setMeetups]=useState<NativeSession[]>([]);
  const [meetupError,setMeetupError]=useState("");
  const [takingDown,setTakingDown]=useState<string|null>(null);
  const [editing,setEditing]=useState(false);
  const refreshMeetups=useCallback(async()=>{try{setMeetups((await listMyMeetups()).sessions);setMeetupError("");}catch{setMeetupError("Unable to load your meetups. Reopen Profile to retry.");}},[]);
  useFocusEffect(useCallback(()=>{
    void currentUserId().then(setCurrentId);
    void refreshMeetups();
    void currentAvatarUri().then(setAvatar);
    void getVerificationStatus().then(setVerification).catch(()=>setVerification(null));
    void loadPublicProfile().then(data=>{
      setProfile(data);setName(data.displayName);
    }).catch(()=>setProfile(null));
  },[refreshMeetups]));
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
        setProfile(await loadPublicProfile());setSyncFailed(false);
        setNotice("Photo synced. Other members can see it on your meetups.");
      }catch(e){
        setSyncFailed(true);
        setNotice("Photo saved on this phone only. "+(e instanceof Error?e.message:"Server sync failed.")+" Use Sync photo to retry.");
      }
    }catch(e){Alert.alert("Couldn't save photo",e instanceof Error?e.message:"Please choose another photo.");}
    finally{setBusy(false);}
  }
  async function retryPhotoSync(){
    if(!avatar||busy)return;
    setBusy(true);setNotice(null);
    try{
      await syncProfilePhoto(avatar);setProfile(await loadPublicProfile());setSyncFailed(false);
      setNotice("Photo synced. Other members can see it on your meetups.");
    }catch(e){setSyncFailed(true);setNotice(e instanceof Error?e.message:"Photo sync failed. Try again.");}
    finally{setBusy(false);}
  }
  async function removePhoto(){
    setBusy(true);
    try{
      await removeSyncedPhoto();
      await removeLocalProfilePhoto();
      setAvatar(null);setSyncFailed(false);
      setProfile(await loadPublicProfile().catch(()=>null));
      setNotice("Profile photo removed.");
    }catch(e){setNotice(e instanceof Error?e.message:"Could not remove profile photo. Try again.");}
    finally{setBusy(false);}
  }
  async function saveName(){
    setBusy(true);
    try{
      await changeDisplayName(name);
      setNotice("Your name has been updated.");setEditing(false);
      setProfile(await loadPublicProfile());
    }catch(e){Alert.alert("Couldn't save name",e instanceof Error?e.message:"Try again.");}
    finally{setBusy(false);}
  }
  function confirmTakeDown(session:NativeSession){
    if(takingDown)return;
    Alert.alert("Take down this meetup?","This removes your post and notifies guests. It cannot be undone.",[
      {text:"Keep meetup",style:"cancel"},
      {text:"Take down",style:"destructive",onPress:()=>void (async()=>{
        setTakingDown(session.id);
        try{await takeDownMeetup(session.id);await refreshMeetups();}
        catch(e){Alert.alert("Unable to take down",e instanceof Error?e.message:"Try again.");}
        finally{setTakingDown(null);}
      })()}
    ]);
  }
  const approved=verification?.verified===true;
  const pending=verification?.status==="pending";
  return <Screen><ScrollView scrollsChildToFocus={false} removeClippedSubviews={false} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
    contentContainerStyle={{paddingBottom:layout.scrollBottom}}>
    <Eyebrow>YOUR SPACE</Eyebrow>
    <Heading title="My profile" subtitle="Your identity, your plans, your Tokea experience."/>
    {!currentId?<Paper>
      <Text style={{color:colors.ink,fontSize:17,fontWeight:"800",marginBottom:8}}>Welcome to Tokea</Text>
      <Text style={{color:colors.muted,marginBottom:15}}>Sign in to keep your profile and requests in one place.</Text>
      <Action compact label="Sign in with phone" onPress={()=>router.push("/sign-in")}/>
    </Paper>:<>
      <Paper>
        <View style={{flexDirection:"row",alignItems:"center",gap:space.lg,paddingVertical:space.xs,marginBottom:editing?space.lg:0}}>
          <View style={{borderWidth:3,borderColor:colors.brandSoft,borderRadius:60,padding:4}}>
            <PersonAvatar userId={currentId} name={profile?.displayName||"You"}
              hasPhoto={profile?.hasPhoto??false} photoVersion={profile?.photoVersion}
              localUri={avatar} size={72}/>
          </View>
          <View style={{flex:1,gap:space.xs}}>
            <View style={{flexDirection:"row",alignItems:"center",gap:6}}>
              <Text style={{color:colors.ink,fontSize:22,fontWeight:"800",letterSpacing:-.5,flexShrink:1}}>{profile?.displayName||"Your name"}</Text>
              {approved?<VerifiedBadge size={22}/>:null}
            </View>
            <Text style={{color:colors.muted,fontSize:12}}>{approved?"Age verified":"Your public profile"}</Text>
            <Pressable accessibilityRole="button" onPress={()=>setEditing(v=>!v)} style={{minHeight:layout.tapHeight,justifyContent:"center",alignSelf:"flex-start"}}>
              <Text style={{color:colors.brand,fontSize:13,fontWeight:"800"}}>{editing?"Close editor":"Edit profile"}</Text>
            </Pressable>
          </View>
        </View>
        {editing?<View style={{gap:space.md,borderTopWidth:1,borderTopColor:colors.border,paddingTop:space.lg}}>
          <Text style={{color:colors.ink,fontSize:13,fontWeight:"800"}}>Display name</Text>
          <TextInput value={name} onChangeText={setName} maxLength={60} accessibilityLabel="Display name"
            placeholder="How should people call you?" placeholderTextColor={colors.subtle}
            style={fieldStyle}/>
          <Action compact label="Save changes" disabled={busy||name.trim().length<2} onPress={()=>void saveName()}/>
          <Action compact secondary icon="image-outline" label={busy?"Saving photo…":"Change profile photo"} disabled={busy} onPress={()=>void chooseAvatar()}/>
          {avatar||profile?.hasPhoto?<Action compact secondary label="Remove photo" disabled={busy} onPress={()=>void removePhoto()}/>:null}
          {avatar?<View style={{gap:space.sm}}>
            <Text style={{color:colors.muted,fontSize:12,lineHeight:19}}>{profile?.hasPhoto&&!syncFailed?"A public photo is synced. Sync again if the phone photo is newer.":"Your phone photo is not confirmed on the server."}</Text>
            <Action compact secondary icon="cloud-upload-outline" label="Sync photo" disabled={busy} onPress={()=>void retryPhotoSync()}/>
          </View>:null}
          <Text style={{color:colors.subtle,fontSize:11,lineHeight:18}}>Your public profile photo is separate from private verification images.</Text>
        </View>:null}
        {notice?<View style={{marginTop:12}}><MessageBox text={notice}/></View>:null}
      </Paper>

      <SectionHeading title="My meetups" caption="Manage your active posts"/>
      <Paper>
        {meetupError?<MessageBox text={meetupError}/>:null}
        {!meetupError&&meetups.length===0?<Text style={{fontSize:13,color:colors.muted,lineHeight:21}}>You have no active meetups.</Text>:null}
        {meetups.map((s,index)=><View key={s.id} style={{paddingTop:index===0?0:space.lg,paddingBottom:space.sm,borderBottomWidth:index===meetups.length-1?0:1,borderBottomColor:colors.border,gap:space.xs}}>
          <Pressable accessibilityRole="button" onPress={()=>router.push({pathname:"/session/[id]",params:{id:s.id}})} style={{flexDirection:"row",alignItems:"center",gap:10}}>
            <View style={{flex:1,gap:4}}>
              <Text style={{color:colors.ink,fontSize:15,fontWeight:"800"}}>{s.title}</Text>
              <Text style={{fontSize:12,color:colors.muted}}>{s.neighbourhood} · {meetupTimeLabel(s.startsAt)}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.brand}/>
          </Pressable>
          <Pressable accessibilityRole="button" disabled={takingDown!==null} onPress={()=>confirmTakeDown(s)} style={{flexDirection:"row",alignItems:"center",gap:space.sm,minHeight:layout.tapHeight}}>
            <Ionicons name="trash-outline" color={colors.danger} size={18}/><Text style={{fontSize:13,color:colors.danger,fontWeight:"700"}}>{takingDown===s.id?"Taking down…":"Take down meetup"}</Text>
          </Pressable>
        </View>)}
        {approved?<View style={{marginTop:14}}><Action compact label="Host meetup" icon="add" shadow onPress={()=>router.push("/host")}/></View>:null}
      </Paper>

      <SectionHeading title="Verification & safety" caption="Keep meetups safe for everyone"/>
      <View style={{borderRadius:layout.cardRadius,borderWidth:1,borderColor:approved?"#D6EEDF":"#E5D9F9",
        backgroundColor:approved?colors.successSoft:colors.brandPale,
        padding:layout.cardPadding,marginBottom:layout.cardGap}}>
        <View style={{flexDirection:"row",alignItems:"center",gap:12}}>
          <View style={{width:46,height:46,borderRadius:14,alignItems:"center",justifyContent:"center",
            backgroundColor:colors.card}}>
            <Ionicons name={approved?"checkmark-circle":"shield-outline"}
              size={24} color={approved?"#1684E8":colors.brand}/>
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
        <Action compact icon="shield-checkmark-outline" label={approved?"Verification status":
          pending?"Review progress":"Verify my age"} onPress={()=>router.push("/verification")}/>
      </View>

      <SectionHeading title="Preferences" caption="Privacy and account settings"/>
      <Paper>
        <Pressable accessibilityRole="button" onPress={()=>router.push("/notifications")}
          style={{flexDirection:"row",alignItems:"center",minHeight:layout.controlHeight,gap:space.md}}>
          <Ionicons name="notifications-outline" color={colors.brand} size={21}/>
          <Text style={{color:colors.ink,fontWeight:"700",fontSize:14,flex:1}}>
            In-app notifications
          </Text>
          <Ionicons name="chevron-forward" color={colors.subtle} size={18}/>
        </Pressable>
        <View style={{height:1,backgroundColor:colors.border,marginVertical:space.xs}}/>
        <Pressable accessibilityRole="button" onPress={()=>router.push("/privacy")}
          style={{flexDirection:"row",alignItems:"center",minHeight:layout.controlHeight,gap:space.md}}>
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
          minHeight:layout.tapHeight,alignSelf:"center",maxWidth:"100%",minWidth:120,gap:space.sm,borderRadius:layout.controlRadius,paddingHorizontal:space.xl,paddingVertical:space.sm,backgroundColor:colors.card,borderWidth:1,
          borderColor:colors.border}}>
        <Ionicons name="log-out-outline" size={19} color={colors.danger}/>
        <Text style={{color:colors.danger,fontWeight:"800",fontSize:13}}>Sign out</Text>
      </Pressable>
    </>}
    <Text style={{color:colors.subtle,textAlign:"center",
      fontSize:11,marginTop:20}}>For adults 18+ only</Text>
  </ScrollView></Screen>;
}
