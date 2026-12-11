import { useEffect } from "react";
import { AppState } from "react-native";
import { Stack, router } from "expo-router";
import * as Notifications from "expo-notifications";
import { listenForPushTap, syncPhoneNotificationPermissions } from "@/push";
import { colors } from "@/theme";
import { ensureProfilePhotoSynced } from "@/profile-photo";

export default function RootLayout() {
  useEffect(() => {
    const sub = listenForPushTap(() => router.push("/notifications"));
    // Detect permission changes made in the phone's Settings app.
    const foreground = AppState.addEventListener("change", (state) => {
      if (state === "active"){void syncPhoneNotificationPermissions();void ensureProfilePhotoSynced().catch(()=>{});}
    });
    // Handles tapping a notification when Tokea was closed.
    void Notifications.getLastNotificationResponseAsync().then((response) => {
      if (response) router.push("/notifications");
    });
    return () => { sub.remove(); foreground.remove(); };
  }, []);
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="welcome" options={{headerShown:false}}/>
      <Stack.Screen name="sign-in" options={{headerShown:false}}/>
      <Stack.Screen name="verification" options={{ headerShown:false }}/>
      <Stack.Screen name="privacy" options={{ headerShown:false }}/>
      <Stack.Screen name="notifications" options={{ headerShown: false }} />
    </Stack>
  );
}
