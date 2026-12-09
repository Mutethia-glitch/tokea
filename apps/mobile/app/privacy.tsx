import { Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import { Eyebrow, Heading, Paper, Screen } from "@/ui";
import { colors, layout, space } from "@/theme";
export default function PrivacyScreen(){
  const paragraphs=[
    ["Phone sign-in","We'll use your Kenyan mobile number to send a one-time sign-in code through Africa's Talking. We don't store the code itself, only a secure short-lived check."],
    ["Profile picture","Your optional profile picture and display name are visible to other members. Your chosen picture is saved on your device, so it stays when you close the app. When syncing is enabled, a protected copy is stored for your account until you remove or change it. This is different from your private ID and selfie photos."],
    ["Nearby meetups","Optional foreground location is reduced to an approximate area to sort nearby meetups. Viewer locations are not saved in the database. Hosts enter a public venue and general area; only the area and available approximate distance appear publicly. The host may send the meeting place in approved group chat. Guests can open a Google Maps search link or ask for directions. Private place records are removed on takedown or after the meetup ends and cleanup runs; recipients may retain copies. No paid Places API is used. Optional general-area lookup and nearby detection use device geocoding. Decline or revoke location permission in Settings and continue browsing. Never post a private address."],
    ["What we collect","We'll ask for a clear photo of your government-issued ID, showing your date of birth, and a selfie. A trained team member checks that you are 18 or older and that the ID belongs to you. We don't use facial-recognition software to make the decision."],
    ["Why","Age verification is required before hosting, requesting to join or entering session chats. You may browse public session listings and view your own profile while your account is unverified."],
    ["Who can see your photos","Only approved members of our review team can see your ID and selfie while reviewing them. Photos are encrypted, are not shown on your profile and won't appear on drink sessions. We keep a record of the decision and review date."],
    ["When photos are deleted","Our plan is to delete both photos as soon as the review is finished or when 24 hours have passed, whichever comes first. Before launch, we must prove that this works reliably even when a system fails. We are not yet collecting real ID photos."],
    ["Review updates","We aim to review within five minutes when our team is available, but it can take longer. We'll notify you when a decision is made. A finished review can't be changed by another reviewer. If we can't verify your photos, you can submit clearer ones in a new application."],
    ["Notifications","We send in-app review-submitted and review-result updates. If you enable phone notifications, we store a device token and send alerts through Expo, Android and iPhone notification services. You can disable permission on your phone."],
    ["Your rights","You may request access, correction, deletion or information about how your data is handled in accordance with applicable Kenyan data-protection law. Contact and operational rights-request channels will be published before launch."],
    ["Current status","This is the policy for the planned native product, currently under local development; production identity collection has not been enabled. Legal and security review must be completed before real people are asked to upload identification."],
  ];
  return <Screen><ScrollView scrollsChildToFocus={false} removeClippedSubviews={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{paddingBottom:layout.scrollBottom}}>
    <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={()=>router.back()}
      style={{height:45,width:45,borderRadius:14,backgroundColor:colors.card,
        borderWidth:1,borderColor:colors.border,alignItems:"center",justifyContent:"center",
        marginBottom:23}}>
      <Ionicons name="arrow-back" color={colors.ink} size={20}/>
    </Pressable>
    <Eyebrow>TRUST & SAFETY</Eyebrow>
    <Heading title="Your privacy matters" subtitle="How we handle your information · Draft policy, 19 November 2026"/>
    <View style={{borderRadius:layout.cardRadius,padding:layout.cardPadding,backgroundColor:colors.brandPale,
      flexDirection:"row",gap:space.md,marginBottom:layout.cardGap,borderColor:"#E8DDF9",borderWidth:1}}>
      <Ionicons name="shield-checkmark-outline" color={colors.brand} size={24}/>
      <Text style={{color:colors.ink,fontSize:13,lineHeight:21,flex:1}}>
        Identity documents are private and reviewed only by authorized staff. Real ID collection is disabled during development.
      </Text>
    </View>
    {paragraphs.map(([heading,body],index)=><Paper key={heading}>
      <View style={{flexDirection:"row",alignItems:"center",gap:10,marginBottom:10}}>
        <Text style={{fontSize:11,fontWeight:"800",color:colors.brand}}>
          {String(index+1).padStart(2,"0")}
        </Text>
        <Text style={{fontWeight:"800",fontSize:16,color:colors.ink,flex:1}}>
          {heading}
        </Text>
      </View>
      <Text style={{fontSize:13,color:colors.muted,lineHeight:22}}>{body}</Text>
    </Paper>)}
  </ScrollView></Screen>;
}
