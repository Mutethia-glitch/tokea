import { strict as assert } from "node:assert";
import { readFile } from "node:fs/promises";
import { displayCopy } from "../src/display-copy.ts";
import { shouldAskNotificationPermission } from "../src/notification-policy.ts";
import { DRINK_PHOTOS, getDrinkBanner } from "../src/drink-photos.ts";

assert.equal(displayCopy("First\\nSecond"),"First\nSecond");
assert.equal(displayCopy("First\\r\\nSecond"),"First\nSecond");
assert.equal(displayCopy("One\\tTwo"),"One Two");
assert.equal(displayCopy("An ordinary message"),"An ordinary message");
assert.equal(displayCopy("literal new\nline"),"literal new\nline");

const verification=await readFile(new URL("../app/verification.tsx",import.meta.url),"utf8");
assert.ok(verification.includes("AGE_TIPS.map"),"Age tips must render individual rows");
assert.ok(!verification.includes("\\n•"),"No literal backslash-n bullet list");

const welcome=await readFile(new URL("../app/welcome.tsx",import.meta.url),"utf8");
const adult=welcome.match(/For adults 18\+ only/g)??[];
assert.equal(adult.length,1,"One standalone age notice on welcome");
assert.ok(!welcome.includes("Skip sign-in"),"Native app must not bypass OTP");
const profile=await readFile(new URL("../app/(tabs)/profile.tsx",import.meta.url),"utf8");
assert.ok(profile.includes('signOut().then(()=>router.replace("/welcome"))'),
  "Native sign out must return to preview-faithful welcome, not skip directly to login");

const signIn=await readFile(new URL("../app/sign-in.tsx",import.meta.url),"utf8");
assert.ok(signIn.includes('router.replace("/(tabs)")'),
  "Successful OTP must land on Discover");
assert.ok(!signIn.includes('router.replace("/verification")'),
  "Phone OTP must not redirect directly to identity review");
const inbox=await readFile(new URL("../app/notifications.tsx",import.meta.url),"utf8");
assert.ok(inbox.includes('item.route === "/profile"')&&inbox.includes('router.push("/(tabs)/profile")'),
  "Tapping the in-app age reminder must open Profile");

assert.equal(shouldAskNotificationPermission("undetermined",true,false),true);
assert.equal(shouldAskNotificationPermission("undetermined",true,true),false);
assert.equal(shouldAskNotificationPermission("denied",true,false),false);
assert.equal(shouldAskNotificationPermission("granted",true,false),false);
assert.equal(shouldAskNotificationPermission("undetermined",false,false),false);
const discover=await readFile(new URL("../app/(tabs)/index.tsx",import.meta.url),"utf8");
assert.ok(discover.includes('testID="tokea-notifications-button"') &&
  discover.includes('router.navigate("/notifications")') &&
  discover.includes("hitSlop={12}"),"Discover must have a visible, tappable notification bell");
const profileWithPermissions=await readFile(new URL("../app/(tabs)/profile.tsx",import.meta.url),"utf8");
assert.ok(!profileWithPermissions.includes("Enable phone notifications"),
  "Phone permissions should be managed by the OS prompt and settings, not a Profile button");
const push=await readFile(new URL("../src/push.ts",import.meta.url),"utf8");
assert.ok(push.includes("Notifications.requestPermissionsAsync()") &&
  push.includes("syncPhoneNotificationPermissions") &&
  push.includes('await SecureStore.setItemAsync(ASKED_KEY, "1")'),
  "Request the standard OS permission once and remember a decline");
const notificationSource=await readFile(new URL("../app/notifications.tsx",import.meta.url),"utf8");
assert.ok(notificationSource.includes("useFocusEffect")&&notificationSource.includes("await markAllNotificationsRead()"),
  "Opening notifications must mark current items read");
const tabs=await readFile(new URL("../app/(tabs)/_layout.tsx",import.meta.url),"utf8");
assert.ok(tabs.includes("@react-native-vector-icons/ionicons"),
  "Tab navigation uses a real icon font, not text placeholders");
assert.ok(!tabs.includes('glyph="⌕"')&&!tabs.includes('glyph="◯"'),
  "Legacy placeholder tab symbols must not return");
const nativeCards=await readFile(new URL("../src/native-cards.tsx",import.meta.url),"utf8");
assert.ok(nativeCards.includes("SessionCard")&&nativeCards.includes("Ionicons"),
  "Meetup cards should keep the redesigned icon-led presentation");
const host=await readFile(new URL("../app/host.tsx",import.meta.url),"utf8");
assert.ok(host.includes("publishSession({")&&host.includes("guestCapacity"),
  "The redesigned host form must preserve the real session creation API");
// Phase 1: one real category photo, consistent across Host, Discover and detail.
const expectedCategories=[
  "Beer","Wine","Cocktails","Muratina","Whiskey","Vodka","Gin","Rum",
  "Tequila","Brandy","Spirits","Coffee","Soft drinks","Tea",
];
assert.deepEqual(Object.keys(DRINK_PHOTOS).sort(),[...expectedCategories].sort(),
  "Every Tokea drink category must have exactly one banner");
assert.equal(new Set(Object.values(DRINK_PHOTOS)).size,expectedCategories.length,
  "Each category must have its own distinct photo");
for(const category of expectedCategories){
  assert.ok(getDrinkBanner(category).startsWith("https://")||getDrinkBanner(category).startsWith("data:image/jpeg;base64,"),category+" banner needs a valid image source");
  assert.equal(getDrinkBanner(category),DRINK_PHOTOS[category],
    "Category banner selection must be stable after revisits");
}
assert.ok(DRINK_PHOTOS.Wine.includes("photo-1690986535140-dc095e75b726"),
  "Wine photo should show several glasses from the curated tasting table");
const hostPhoto=await readFile(new URL("../app/host.tsx",import.meta.url),"utf8");
assert.ok(hostPhoto.includes("getDrinkBanner(category)") &&
  hostPhoto.includes("YOUR MEETUP BANNER"),
  "Host must show a category-reactive live photo preview");
const sessionDetails=await readFile(new URL("../app/session/[id].tsx",import.meta.url),"utf8");
assert.ok(nativeCards.includes("getDrinkBanner(session.category)") &&
  sessionDetails.includes("getDrinkBanner(session.category)"),
  "Discover cards and session details must use the same category photo");
// Camera/gallery controls must be hidden unless the backend explicitly allows uploads.
assert.ok(verification.includes("status?.canUpload===true") &&
  verification.includes("Document uploads are unavailable"),
  "Identity-photo capture must be hidden when secure uploads are not enabled");
console.log("Native copy, OTP, inbox, banners and safe ID-upload availability checks passed.");

const {todayMeetupStart,kenyaTime,durationLabel}=await import("../src/meetup-time.ts");
const fixed=new Date("2026-12-09T14:00:25Z");
assert.equal(kenyaTime(fixed),"17:00");
assert.equal(todayMeetupStart("18:30",fixed)?.toISOString(),"2026-12-09T15:30:00.000Z");
assert.equal(todayMeetupStart("16:59",fixed),null);
assert.equal(todayMeetupStart("24:00",fixed),null);
assert.equal(todayMeetupStart("00:01",new Date("2026-12-09T21:00:00Z"))?.toISOString(),"2026-12-09T21:01:00.000Z");
assert.equal(durationLabel(90),"1 hr 30 min");
assert.ok(host.includes('accessibilityLabel="Meeting place"')&&!host.includes('accessibilityLabel="Session date"'));
assert.ok(discover.includes("automaticNearbyArea")&&!discover.includes("Use my location")&&nativeCards.includes("distanceLabel"));
assert.ok(DRINK_PHOTOS.Muratina.startsWith("data:image/jpeg;base64,"));
assert.ok(profile.includes("My meetups")&&profile.includes("Take down meetup")&&profile.includes("approved?<VerifiedBadge"));
assert.ok(nativeCards.includes("session.hostVerified===true")&&sessionDetails.includes("session.hostVerified===true"));
console.log("Same-day hosting, custom places, nearby location, host management and verification badge checks passed.");

const tabOrder=["index","requests","host-action","chats","profile"].map(name=>tabs.indexOf('name="'+name+'"'));
assert.ok(tabOrder.every((n,i)=>n>=0&&(i===0||n>tabOrder[i-1])), "Host action belongs between Requests and Chats");
assert.ok(tabs.includes('title:"Host"')&&tabs.includes('name="add"')&&tabs.includes('e.preventDefault()')&&tabs.includes('verification.verified?"/host":"/verification"'),"Center Host must be a gated plus action");
assert.ok(!discover.includes("MAKE THE FIRST MOVE")&&!discover.includes("Host a drink")&&!discover.includes('onPress={host}'),"Discover must not contain the hosting banner");
assert.ok(host.includes("getVerificationStatus()")&&host.includes('router.replace("/verification")')&&host.includes("if(!allowed||busy||venue.trim()"),"Direct hosting route must also fail closed before rendering");
console.log("Five-tab navigation, Discover hosting banner removal and Host age gate checks passed.");

const chat=await readFile(new URL("../app/chats/[id].tsx",import.meta.url),"utf8");
assert.ok(chat.includes("canShare")&&chat.includes("Send location")&&chat.includes("item.id===sharedMessageId?sharedPlace:null")&&chat.includes("meetingMapsUrl"));
assert.ok(host.includes("Meetup bio")&&host.includes('accessibilityLabel="Meeting place"')&&!host.includes("Locate selected place"));
assert.ok(nativeCards.includes("session.bio")&&nativeCards.includes('flex:1,flexDirection:"row",alignItems:"center",gap:4'));
for(const path of ["(tabs)/index.tsx","(tabs)/profile.tsx","(tabs)/requests.tsx","(tabs)/chats.tsx","host.tsx","verification.tsx","privacy.tsx","session/[id].tsx","sign-in.tsx","welcome.tsx","notifications.tsx","chats/[id].tsx"]){
  const source=await readFile(new URL("../app/"+path,import.meta.url),"utf8");
  for(const match of source.matchAll(/<(?:ScrollView|FlatList)(?=\s|>)[^>]*>/g))assert.ok(match[0].includes("scrollsChildToFocus={false}"),path+" must not auto-scroll to focused child");
}
console.log("Private meeting pin, bio, nearby and app-wide scroll guard checks passed.");

assert.ok(!/manualLat|manualLon|addMapPin|accessibilityLabel="(?:Latitude|Longitude)"|enter coordinates|copy its latitude/.test(host),"Host venue picker must never require manual coordinates");
assert.ok(host.includes('accessibilityLabel="Meeting place"')&&!host.includes('accessibilityLabel="Public neighbourhood"')&&!host.includes("usePlaceSuggestions")&&!host.includes("Search in Maps"),"Host enters venue and area without provider search");
const {meetingMapsUrl,publicAreaForPlace,parseSelectedPlace}=await import("../src/meeting-maps.ts");
assert.equal(publicAreaForPlace("Java House, Westlands"),"Westlands");
assert.equal(publicAreaForPlace("Private home, exact address"),"Kenya");
assert.deepEqual(parseSelectedPlace("Java House, Westlands"),{name:"Java House, Westlands"});
assert.deepEqual(parseSelectedPlace("https://www.google.com/maps/search/?api=1&query=-1.2%2C36.8"),{name:"Selected meeting location",latitude:-1.2,longitude:36.8});
assert.equal(parseSelectedPlace("https://evil.example/maps/place/Java"),null);
assert.equal(parseSelectedPlace("https://maps.app.goo.gl/short"),null);
assert.equal(parseSelectedPlace("https://www.google.com/maps/search/?api=1&query=51%2C0"),null);
assert.equal(meetingMapsUrl({name:"Java House",areaLabel:"Westlands"}),"https://www.google.com/maps/search/?api=1&query=Java%20House%2C%20Westlands%2C%20Kenya");
assert.equal(meetingMapsUrl({name:"Old pin",latitude:-1.2,longitude:36.8}),"https://www.google.com/maps/search/?api=1&query=-1.2%2C36.8");
assert.equal(new URL(meetingMapsUrl({name:"Cafe & Friends #1",areaLabel:"CBD"})).searchParams.get("query"),"Cafe & Friends #1, CBD, Kenya");
console.log("Free named venue links and legacy pins verified.");

// Shared spacing contracts, not device screenshots.
const {space,layout,fieldStyle}=await import("../src/theme.ts");
assert.equal(layout.contentPadding,space.lg);
assert.equal(layout.cardPadding,space.lg);
assert.ok(layout.tapHeight>=44&&layout.controlHeight>=48);
assert.equal(fieldStyle.borderRadius,layout.controlRadius);
assert.equal(fieldStyle.minHeight,layout.controlHeight);
const sharedUI=await readFile(new URL("../src/ui.tsx",import.meta.url),"utf8");
assert.ok(sharedUI.includes("padding:layout.cardPadding")&&sharedUI.includes("paddingHorizontal:layout.contentPadding"));
assert.ok(nativeCards.includes("PremiumButton")&&nativeCards.includes('flexWrap:"wrap",alignItems:"center",columnGap:space.lg'));
assert.ok(host.includes("const inputStyle=fieldStyle")&&host.includes("gap:layout.chipGap"));
assert.ok(!nativeCards.includes("marginRight:8"),"Chip groups own spacing");
assert.ok(chat.includes("maxLength={500}")&&profile.includes("style={fieldStyle}"));
console.log("Shared spacing, controls and card wrapping checks passed.");

assert.ok(chat.includes('isHost&&locationStatus!=="closed"')&&chat.includes("Send current location")&&!chat.includes("Choose on Google Maps")&&!chat.includes("Meeting place to share"),"Host location action remains visible, including legacy posts and after share");
assert.ok(chat.includes("Open shared meeting location")&&chat.includes("Load earlier messages")&&chat.includes("maintainVisibleContentPosition"),"Shared place is independent of message pagination; older pages remain accessible");

const {LOCAL_MURATINA_SOURCE}=await import("../src/muratina-local.ts");
if(LOCAL_MURATINA_SOURCE==="owner-supplied")assert.ok(DRINK_PHOTOS.Muratina.startsWith("data:image/jpeg;base64,"));
assert.ok(!nativeCards.includes("Re-sendings")&&!nativeCards.includes("BannerCredit")&&!host.includes("BannerCredit")&&!sessionDetails.includes("BannerCredit"),"No unrelated attribution on supplied photo");

const chatsTab=await readFile(new URL("../app/(tabs)/chats.tsx",import.meta.url),"utf8");
const requestsTab=await readFile(new URL("../app/(tabs)/requests.tsx",import.meta.url),"utf8");
assert.ok(chatsTab.includes("listConversations()")&&!chatsTab.includes("listRequests"),"Hosted conversations must not depend on accepted requests");
assert.ok(requestsTab.includes("r.canAccept")&&requestsTab.includes("r.chatAvailable")&&requestsTab.includes("RefreshControl"));
assert.ok(chat.includes("composer.current?.focus()")&&chat.includes("showSoftInputOnFocus={true}")&&chat.includes("{chatOpen?<View"),"Focus active composer only, closed chat read-only");
// Match the rendered JSX, not the FlatList<NativeMessage> ref type argument.
const locationControlIndex=chat.indexOf('{isHost&&locationStatus!=="closed"&&chatOpen?');
const messageListIndex=chat.search(/<FlatList(?=\s|>)/);
const composerIndex=chat.indexOf('{chatOpen?<View');
assert.ok(locationControlIndex>=0&&messageListIndex>locationControlIndex&&composerIndex>messageListIndex,"Host location controls must render before the message list and composer");

// UX polish: keep the welcome local-first and location sharing single-purpose.
assert.ok(welcome.includes('label="Get started"')&&welcome.includes('accessibilityLabel="Sign in"')&&welcome.includes('router.push("/sign-in")')&&welcome.includes("WELCOME_HERO"));
assert.ok(nativeCards.includes("hostHasPhoto")&&nativeCards.includes("hostPhotoVersion")&&nativeCards.includes("size={48}"));
const avatarSource=await readFile(new URL("../src/person-avatar.tsx",import.meta.url),"utf8");
assert.ok(avatarSource.includes("currentAvatarUri(userId)")&&avatarSource.includes("authGeneration()")&&avatarSource.includes("format=base64")&&avatarSource.includes("data:image/jpeg;base64,"));
const profilePhotoSource=await readFile(new URL("../src/profile-photo.ts",import.meta.url),"utf8");
assert.ok(profilePhotoSource.includes("id!==expectedUserId")&&profilePhotoSource.includes("await photo.base64()")&&profile.includes("ensureProfilePhotoSynced")&&!profile.includes('label="Sync photo"'));
assert.ok(!chat.includes("Send saved meeting place")&&!chat.includes("Send selected place")&&chat.includes("await currentMeetingPosition()")&&chat.includes("one-time position"));
assert.ok(discover.includes("Image.prefetch(url)")&&discover.includes("warmVisibleBanners(next)")&&discover.includes(".slice(0,4)"));
assert.ok(DRINK_PHOTOS.Beer.includes("photo-1535958636474-b021ee887b13")&&DRINK_PHOTOS.Whiskey.includes("photo-1696182736807-5d21e38056ec")&&DRINK_PHOTOS.Vodka.includes("photo-1649344860373-fd507ac705eb"));
assert.ok(DRINK_PHOTOS.Wine.includes("photo-1690986535140-dc095e75b726"));
console.log("Welcome, authenticated avatars, current-only location and bounded banner warming source checks passed.");

// Patch 2: a default is always present; uploads are optional, owner-only editing is gated.
const customBanner=await readFile(new URL("../src/meetup-banner.ts",import.meta.url),"utf8");
assert.ok(host.includes("chooseMeetupBanner()")&&host.includes("bannerBase64:banner.base64")&&host.includes("Use default banner")&&host.includes("banner?.uri??defaultBanner.uri"));
assert.ok(nativeCards.includes("useMeetupBanner(session,getDrinkBanner(session.category))")&&sessionDetails.includes("useMeetupBanner(session,session?getDrinkBanner(session.category)")&&sessionDetails.includes("isHost&&verified")&&sessionDetails.includes("updateMeetupBanner(session.id"));
assert.ok(customBanner.includes("base64:true")&&customBanner.includes("exif:false")&&customBanner.includes("running<3")&&customBanner.includes("authGeneration()")&&customBanner.includes("fallback"));
assert.ok(profile.includes('label="Host meetup"')&&nativeCards.includes("PremiumButton"));
console.log("Custom banners, authenticated fallback and Profile button source checks passed.");

const premium=await readFile(new URL("../src/premium-button.tsx",import.meta.url),"utf8");
assert.ok(premium.includes("compact=false")&&premium.includes("minHeight:compact?layout.tapHeight:large?56:48")&&premium.includes('alignSelf:compact?"center":"stretch",maxWidth:"100%"'),"Compact actions must retain a tappable minimum and fit available width");
assert.ok(profile.includes('<Action compact label="Host meetup"')&&profile.includes('label={approved?"Verification status"')&&profile.includes('alignSelf:"center",maxWidth:"100%",minWidth:120'),"Profile buttons should fit their content rather than stretch across cards");

const design=await readFile(new URL("../src/lovable-design.ts",import.meta.url),"utf8");
const joinScreen=await readFile(new URL("../app/join/[id].tsx",import.meta.url),"utf8");
assert.ok(welcome.includes("Find your people. Share a drink.")&&welcome.includes("SOCIAL DISCOVERY, REIMAGINED")&&welcome.includes("Public venues · Mutual requests · Accepted chats")&&design.includes("photo-1752850280336-ce9e9b3fa4bf")&&design.includes("InstrumentSerif-Regular.ttf"));
assert.ok(sessionDetails.includes('pathname:"/join/[id]"')&&!sessionDetails.includes("await requestToJoin("));
assert.ok(joinScreen.includes("await requestToJoin(session.id,partySize,note.trim())")&&joinScreen.includes("getVerificationStatus()")&&joinScreen.includes("loadPublicProfile()")&&joinScreen.includes("PersonAvatar")&&joinScreen.includes("NOTE_LIMIT=240")&&joinScreen.includes("Now it’s over to")&&joinScreen.includes('tab:"sent"')&&!joinScreen.includes("sample request")&&joinScreen.includes("scrollsChildToFocus={false}"));
assert.ok(requestsTab.includes('initialTab==="sent"'));
console.log("Lovable welcome and real request-to-join screen contracts passed.");

assert.ok(joinScreen.includes('<EmptyState icon="people-outline" title="This is your meetup"')&&joinScreen.includes('<EmptyState icon="people-outline" title="This meetup is full"'),"Join empty states must supply their icon");

assert.ok(customBanner.includes("DRINK_FALLBACKS")&&customBanner.includes("useDefaultDrinkBanner")&&host.includes("defaultBanner.onError()"));

const {startsMessageGroup,chatDay}=await import("../src/chat-timeline.ts");
const a={id:"a",sessionId:"s",authorId:"u",authorName:"U",text:"Hi",createdAt:"2026-12-11T20:50:00Z"};
assert.equal(startsMessageGroup(undefined,a),true);
assert.equal(startsMessageGroup(a,{...a,id:"b",createdAt:"2026-12-11T20:52:00Z"}),false);
assert.equal(startsMessageGroup(a,{...a,id:"b",authorId:"v"}),true);
assert.equal(startsMessageGroup(a,{...a,id:"b",createdAt:"2026-12-11T20:56:00Z"}),true);
assert.notEqual(chatDay(a.createdAt),chatDay("2026-12-11T21:00:00Z"));
assert.ok(chat.includes("PersonAvatar")&&chat.includes("startsMessageGroup")&&chat.includes("chatDateLabel")&&chat.includes("scrollToEnd")&&chat.includes("dark.panel"));
assert.ok(nativeCards.includes("aspectRatio:BANNER_ASPECT_RATIO")&&host.includes("aspectRatio:BANNER_ASPECT_RATIO")&&sessionDetails.includes("aspectRatio:BANNER_ASPECT_RATIO"));
console.log("Grouped chat timeline, automatic avatar sync and uniform banner framing checks passed.");

assert.ok(chat.includes('<StatusBar barStyle="light-content"/>')&&!/<StatusBar[^>]*backgroundColor=/.test(chat),"React Native status bar must use supported edge-to-edge properties");

// Owner-requested rollback: pin every original remote photo, not just a sample.
const originalBannerIds={
  "Beer": "photo-1535958636474-b021ee887b13",
  "Wine": "photo-1690986535140-dc095e75b726",
  "Cocktails": "photo-1544145945-f90425340c7e",
  "Whiskey": "photo-1696182736807-5d21e38056ec",
  "Vodka": "photo-1649344860373-fd507ac705eb",
  "Gin": "photo-1633119368937-9993a58cdaaa",
  "Rum": "photo-1771962525106-260fbe4930f4",
  "Tequila": "photo-1772651955828-0eca2fec737a",
  "Brandy": "photo-1757694906450-39d43a74bba3",
  "Spirits": "photo-1757889693050-e38bccb50ae9",
  "Coffee": "photo-1509042239860-f550ce710b93",
  "Soft drinks": "photo-1574706226623-e5cc0da928c6",
  "Tea": "photo-1544787219-7f47ccb76574"
};
for(const [category,id] of Object.entries(originalBannerIds))assert.equal(getDrinkBanner(category),`https://images.unsplash.com/${id}?auto=format&fit=crop&w=960&q=82`);
const bannerSelectorSource=await readFile(new URL("../src/drink-photos.ts",import.meta.url),"utf8");
assert.ok(!bannerSelectorSource.includes("PREPARED_BANNERS")&&!bannerSelectorSource.includes("LOCAL_BEER"),"Locally generated newer drink photos cannot override the original selection");

// Keyboard avoidance must be active on Android as well as iOS; timeline shrinks, composer does not.
assert.ok(chat.includes('behavior={Platform.OS==="android"?"height":"padding"}')&&chat.includes('keyboardVerticalOffset={insets.top}')&&chat.includes('style={{flex:1,minHeight:0}} maintainVisibleContentPosition')&&chat.includes('{chatOpen?<View style={{flexShrink:0,')&&chat.includes('onLayout={()=>{if(follow.current&&!loadingOlder)list.current?.scrollToEnd'),"Chat composer must remain outside the shrinking message timeline with explicit keyboard avoidance");

assert.ok(design.includes("LOCAL_NIGHTLIFE_HERO")&&!design.includes("LOCAL_WELCOME")&&welcome.includes("Two women smiling together at a Nairobi nightclub")&&welcome.includes("opacity:1"),"Use the owner-selected nightlife photograph without stale cafe overrides or excessive dimming");

// Behavioral regressions: confirmed images cannot become pending after remote deletion.
const {avatarSyncAction,avatarDisplayOrder}=await import("../src/avatar-sync-policy.ts");
assert.equal(avatarSyncAction(null,null),"none");
assert.equal(avatarSyncAction("draft",null),"upload");
assert.equal(avatarSyncAction("draft","old"),"upload");
assert.equal(avatarSyncAction("synced","synced"),"reconcile");
assert.deepEqual(avatarDisplayOrder("synced",null,true,false),[null]);
assert.deepEqual(avatarDisplayOrder("synced","new-server",true,true),["new-server","synced"]);
assert.deepEqual(avatarDisplayOrder("draft","old-server",false,true),["draft","old-server"]);
assert.deepEqual(avatarDisplayOrder(null,"remote",false,true),["remote"]);
assert.ok(profilePhotoSource.includes('action==="reconcile"')&&profilePhotoSource.includes("await removeLocalProfilePhoto(id)")&&avatarSource.includes("avatarDisplayOrder("));
console.log("Avatar deletion, draft retry and cross-device display policy passed.");
