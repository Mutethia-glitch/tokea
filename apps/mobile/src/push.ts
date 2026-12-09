import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import * as SecureStore from "expo-secure-store";
import Constants from "expo-constants";
import { api, getAccessToken } from "./api";
import { currentUserId, authGeneration } from "./phone-login";
import { shouldAskNotificationPermission } from "./notification-policy";

const CHANNEL = "tokea_updates";
const ASKED_KEY = "tokea_notification_permission_asked_v1";
const REGISTERED_KEY = "tokea_registered_push_device_v1";
type RegisteredDevice = { userId: string; deviceId: string; token: string };
let syncing: Promise<void> | null = null;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

async function savedRegistration(): Promise<RegisteredDevice | null> {
  const saved = await SecureStore.getItemAsync(REGISTERED_KEY);
  if (!saved) return null;
  try {
    const value: unknown = JSON.parse(saved);
    if (typeof value === "object" && value !== null &&
      "userId" in value && typeof value.userId === "string" &&
      "deviceId" in value && typeof value.deviceId === "string" &&
      "token" in value && typeof value.token === "string") {
      return { userId: value.userId, deviceId: value.deviceId, token: value.token };
    }
  } catch { /* Re-register after bad local metadata. */ }
  return null;
}

/** Clear the old device binding while the member's access token still exists.
 * Local sign-out must succeed even when the API is offline.
 */
export async function unregisterPhonePushForSignOut() {
  const old = await savedRegistration();
  const userId = await currentUserId();
  if (old && old.userId === userId) {
    try { await api(`/v1/devices/${old.deviceId}`, "DELETE"); }
    catch { /* A later sign-in can rebind the token; do not block local sign-out. */ }
  }
  await SecureStore.deleteItemAsync(REGISTERED_KEY);
}

/** The operating system controls notification permission.
 * Ask at most once after an authenticated app visit; never prompt again after decline.
 * Later system-settings approval is detected on foreground and registered when
 * a real Expo project, secure API and push credentials have been provisioned.
 */
async function syncPermissions() {
  if (Platform.OS !== "android" && Platform.OS !== "ios") return;
  const epoch=authGeneration();
  const userId = await currentUserId();
  if (!userId || !(await getAccessToken())||epoch!==authGeneration()) return;

  // Android 13+ needs the channel before requesting permission or a push token.
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: "Tokea updates",
      importance: Notifications.AndroidImportance.HIGH,
    });
  }

  let permission = await Notifications.getPermissionsAsync();
  const previouslyAsked = (await SecureStore.getItemAsync(ASKED_KEY)) === "1";
  if (!permission.granted &&
      shouldAskNotificationPermission(permission.status, permission.canAskAgain, previouslyAsked)) {
    // Persist before presenting the native dialog so denial never triggers nagging.
    await SecureStore.setItemAsync(ASKED_KEY, "1");
    permission = await Notifications.requestPermissionsAsync();
  }
  if (!permission.granted) {
    // System permission can be revoked after previously being granted.
    if (await savedRegistration()) await unregisterPhonePushForSignOut();
    return;
  }

  // Permission approval alone does not mean remote push delivery is configured.
  // Registration activates automatically on a later foreground visit once ready.
  const projectId = Constants.easConfig?.projectId ?? Constants.expoConfig?.extra?.eas?.projectId;
  if (typeof projectId !== "string" || projectId.startsWith("SET_REAL_")) return;
  if (!process.env.EXPO_PUBLIC_API_URL?.startsWith("https://")) return;

  const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
  const old = await savedRegistration();
  if(epoch!==authGeneration()||await currentUserId()!==userId)return;
  if(old?.userId===userId&&old.token!==token)await api(`/v1/devices/${old.deviceId}`,"DELETE").catch(()=>{});
  if(epoch!==authGeneration())return;
  const result = await api<{ deviceId: string }>("/v1/devices", "POST", {
    token, platform: Platform.OS,
  });
  if (!result.deviceId) throw Error("Device push registration did not return an ID.");
  if(epoch!==authGeneration())return;
  await SecureStore.setItemAsync(REGISTERED_KEY, JSON.stringify({
    userId, deviceId: result.deviceId, token,
  } satisfies RegisteredDevice));
}

/** Safe on login, Discover focus and returning from phone app settings. */
export function syncPhoneNotificationPermissions(): Promise<void> {
  if (!syncing) {
    syncing = syncPermissions()
      .catch((error: unknown) => {
        if (__DEV__) console.warn("Tokea notification permissions:", error);
      })
      .finally(() => { syncing = null; });
  }
  return syncing;
}

export function listenForPushTap(onTap: () => void) {
  return Notifications.addNotificationResponseReceivedListener(() => onTap());
}
