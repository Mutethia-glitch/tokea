import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import { Eyebrow, Screen } from "@/ui";
import { Action, MessageBox } from "@/native-cards";
import { colors, layout, space } from "@/theme";
import { TokeaLogo } from "@/branding";
import { completeLogin, normalizeKenyanPhone, requestLoginCode } from "@/phone-login";

export default function SignInScreen(){
  const [phone,setPhone]=useState("");
  const [code,setCode]=useState("");
  const [stage,setStage]=useState<"phone"|"code">("phone");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState<string|null>(null);
  async function request(){
    try{
      normalizeKenyanPhone(phone);
      setBusy(true);setError(null);
      await requestLoginCode(phone);
      setStage("code");
    }catch(e){setError(e instanceof Error?e.message:"Unable to send a code.");}
    finally{setBusy(false);}
  }
  async function verify(){
    try{
      setBusy(true);setError(null);
      await completeLogin(phone,code);
      // Phone ownership grants browsing, not age approval.
      router.replace("/(tabs)");
    }catch(e){setError(e instanceof Error?e.message:"Unable to sign in.");}
    finally{setBusy(false);}
  }
  return <Screen><KeyboardAvoidingView style={{flex:1}}
    behavior={Platform.OS==="ios"?"padding":undefined}>
    <ScrollView scrollsChildToFocus={false} removeClippedSubviews={false} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
      contentContainerStyle={{paddingBottom:layout.scrollBottom,flexGrow:1}}>
      <View style={{flexDirection:"row",alignItems:"center",
        justifyContent:"space-between",marginBottom:39}}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back" hitSlop={10}
          onPress={()=>stage==="code"?setStage("phone"):router.back()}
          style={{width:47,height:47,borderRadius:15,backgroundColor:colors.card,
            borderColor:colors.border,borderWidth:1,alignItems:"center",justifyContent:"center"}}>
          <Ionicons name="arrow-back" color={colors.ink} size={21}/>
        </Pressable>
        <TokeaLogo size={23}/>
      </View>

      <View style={{height:58,width:58,borderRadius:19,backgroundColor:colors.brandSoft,
        alignItems:"center",justifyContent:"center",marginBottom:27}}>
        <Ionicons name={stage==="phone"?"phone-portrait-outline":"keypad-outline"}
          color={colors.brand} size={29}/>
      </View>
      <Eyebrow>{stage==="phone"?"WELCOME TO TOKEA":"ONE LAST STEP"}</Eyebrow>
      <Text style={{color:colors.ink,fontWeight:"800",fontSize:31,lineHeight:37,
        letterSpacing:-.9,marginBottom:10}}>
        {stage==="phone"?"Your number, please.":"Check your messages."}
      </Text>
      <Text style={{fontSize:14,color:colors.muted,lineHeight:23,marginBottom:30}}>
        {stage==="phone"?
          "Sign in with your Kenyan phone number. We'll text you a one-time code.":
          "Enter the six-digit code we sent to your phone. It expires in five minutes."}
      </Text>
      {error?<MessageBox text={error}/>:null}
      <View style={{backgroundColor:colors.card,borderRadius:layout.cardRadius,borderWidth:1,
        borderColor:colors.border,padding:layout.cardPadding}}>
        {stage==="phone"?<>
          <Text style={{fontSize:13,fontWeight:"800",color:colors.ink,marginBottom:10}}>
            Mobile phone number
          </Text>
          <View style={{flexDirection:"row",alignItems:"center",gap:11,
            borderWidth:1,borderColor:colors.borderStrong,borderRadius:layout.controlRadius,
            backgroundColor:colors.card,paddingHorizontal:space.lg,marginBottom:space.lg}}>
            <Text style={{fontWeight:"800",color:colors.brand,fontSize:15}}>+254</Text>
            <View style={{width:1,height:25,backgroundColor:colors.borderStrong}}/>
            <TextInput keyboardType="phone-pad" autoComplete="tel"
              accessibilityLabel="Kenyan mobile number"
              placeholder="0712 345 678" placeholderTextColor={colors.subtle}
              value={phone} onChangeText={setPhone} maxLength={20}
              style={{minHeight:layout.controlHeight,color:colors.ink,fontSize:17,flex:1}}/>
          </View>
          <Action label={busy?"Sending code…":"Send verification code"}
            disabled={busy||phone.trim().length<10} onPress={()=>void request()}/>
        </>:<>
          <Text style={{fontSize:13,fontWeight:"800",color:colors.ink,marginBottom:11}}>
            Six-digit code
          </Text>
          <TextInput accessibilityLabel="Six-digit sign-in code"
            value={code} onChangeText={t=>setCode(t.replace(/\D/g,""))}
            maxLength={6} keyboardType="number-pad" autoComplete="sms-otp"
            placeholder="000000" placeholderTextColor={colors.subtle}
            style={{minHeight:64,borderColor:colors.borderStrong,borderWidth:1,
              borderRadius:layout.controlRadius,backgroundColor:colors.card,color:colors.ink,
              paddingHorizontal:space.lg,fontSize:27,letterSpacing:9,marginBottom:18,
              textAlign:"center"}}/>
          <Action label={busy?"Checking…":"Continue to Discover"}
            disabled={busy||!/^[0-9]{6}$/.test(code)} onPress={()=>void verify()}/>
          <Pressable accessibilityRole="button" disabled={busy}
            onPress={()=>void request()} style={{minHeight:47,alignItems:"center",
              justifyContent:"center",marginTop:10}}>
            <Text style={{color:colors.brand,fontWeight:"800",fontSize:13}}>
              Send a new code
            </Text>
          </Pressable>
        </>}
      </View>
      <View style={{flexDirection:"row",alignItems:"flex-start",gap:8,
        marginTop:25,paddingHorizontal:8}}>
        <Ionicons name="shield-checkmark-outline" color={colors.brand} size={18}/>
        <Text style={{color:colors.muted,fontSize:12,lineHeight:20,flex:1}}>
          For adults 18+ only. You can browse before age verification, but hosting and joining require approval.
        </Text>
      </View>
    </ScrollView>
  </KeyboardAvoidingView></Screen>;
}
