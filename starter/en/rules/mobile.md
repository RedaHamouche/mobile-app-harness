# Mobile

<a id="mobile1"></a>

## Offline and unstable network

*Any action that needs the network*

**Guarantee** · Decide per action: forbidden offline, queued, or local. The app says what is not synced yet. A queued action is replayed without a duplicate (see Idempotency).

**Proof** · Airplane mode, very slow network, connection lost mid-send, network coming back.

**What can go wrong** · The user fills in a form in the subway. The app shows an endless spinner, then loses the input.

**Example** · The input is kept on the device with the note "waiting to send", and goes out when the network returns with its idempotency key.

**Tools** · `@react-native-community/netinfo` for network state. TanStack Query offline mutations and persisted cache. WatermelonDB for a synced local database.

**Resume an offline submission · Unreliable network write** · Persist the operation locally before sending. Reuse its ID on each retry for server-side deduplication. Drop the reply after the write, restart the app and reconnect. Verify one lasting effect and removal of the pending operation.

**Test case** · Post a comment and drop the acknowledgement. After an offline restart, the retry uses the same ID and only one comment appears.

**Test tools** · Maestro · Proxyman

<a id="mobile2"></a>

## App lifecycle

*Background, return to foreground, app killed by the system*

**Guarantee** · The app can be suspended or killed at any time. On return to the foreground, it re-reads what may have changed. A draft in progress survives the app being closed.

**Proof** · Backgrounded mid-send, return after an hour, app killed then reopened.

**What can go wrong** · The user takes a call in the middle of a form. When they come back, the app has restarted and everything is lost.

**Example** · The draft is saved on every change. On return to the foreground, displayed data is re-read if it is more than a few minutes old.

**Tools** · React Native's `AppState`. TanStack Query refetch on focus, with `focusManager` wired to `AppState`.

**Handle lifecycle interruptions · Background transition** · Save edits as the user types. Refresh remote data on return while preserving local changes. Terminate the background process and change unrelated data remotely. Verify both changes after relaunch.

**Test case** · Start a caption, open the camera, then terminate the app. On return, the caption still belongs to the right draft.

**Test tools** · Maestro · adb

<a id="mobile3"></a>

## Old installed versions

*Any API change*

**Guarantee** · App versions that are several months old stay in service. The server supports them, or tells them clearly to update, thanks to a remotely controlled minimum version.

**Proof** · The oldest supported version tried against the current server. The forced update screen shows when it should.

**What can go wrong** · A field is removed from the API. Users who have not updated see a blank screen, with no explanation.

**Example** · The app sends its version with every request. Below the minimum version, the server answers "update required" and the app shows the link to the store.

**Tools** · A version header sent by the app. Firebase Remote Config or a simple API endpoint for the minimum version.

**Support older clients · Older installed apps** · Retain fields needed by supported versions. Provide an update path for expired clients. Complete the flow on the oldest supported client. Check that an expired client offers an update without looping.

**Test case** · Add a Paused state to a test subscription. The oldest supported app still opens the screen without showing the subscription as active.

**Test tools** · Pact · Maestro

<a id="mobile4"></a>

## Local storage migration

*Format of the data kept on the device changed*

**Guarantee** · Local data carries a format version number. Data in an old format is converted, and unreadable data is reset cleanly, with no crash at startup.

**Proof** · Install an old version, fill it with data, then update without uninstalling.

**What can go wrong** · After the update, the app reads an old format, crashes at launch, and the user's only way out is to uninstall.

**Example** · The storage contains `schemaVersion: 3`. At launch, the app applies conversions 3 to 4 then 4 to 5 before reading anything.

**Tools** · The `version` and `migrate` options of Zustand's `persist` middleware. Numbered migrations for SQLite.

**Migrate local data in place · Local storage change** · Version the schema and make migration resumable. Separate rebuildable cache from unique local data. Upgrade in place, interrupt migration and restart. Verify that each unique local record survives exactly once.

**Test case** · Upgrade an app with two offline notes sharing a title. Both texts should survive migration with their distinct IDs intact.

**Test tools** · SQLite · Maestro

<a id="mobile5"></a>

## Irreversible release

*Any store submission*

**Guarantee** · A published version cannot be recalled. So: phased rollout, readable crash reports, and a remote switch whose default value is safe if the configuration is unreachable. Over-the-air JavaScript updates, if set up, give a faster fix path without touching native code. Green JavaScript tests do not prove that the native app builds and starts.

**Proof** · A deliberate crash of the release build comes back readable. A switch turned off is verified on a device.

**What can go wrong** · A bug reaches every user at once, and the fix has to wait for another store review.

**Example** · On Google Play, rollout at 5% then 20% then 100% while watching the crash rate. On the App Store, phased release follows a fixed 7-day schedule, can be paused, and only applies to automatic updates. The new feature sits behind a switch that can be turned off without a new version.

**Tools** · App Store and Google Play phased rollout. Sentry or Crashlytics with symbol files uploaded. Feature flags. EAS Update for over-the-air updates.

**Plan for issues after store release · Native app rollout** · Plan a staged rollout and a remote switch for builds already installed. Disable the feature on an installed test candidate. Verify that the existing flow works without reinstalling.

**Test case** · Simulate a crash in the new scanner on staging. Disable it remotely and verify that manual entry works on the same installation.

**Test tools** · Firebase Remote Config · Maestro

<a id="mobile6"></a>

## On-device testing

*Native feature, permission, keyboard, purchase, notification*

**Guarantee** · The simulator and the browser do not validate the operating system. Try it on a real device, with the release candidate.

**Proof** · Journey run on a real device, deviations noted. If it was not done, say so.

**What can go wrong** · Everything works on the simulator. On a real phone, the keyboard covers the submit button.

**Example** · Before every release: fresh install, login, main journey, backgrounding, receiving a notification.

**Tools** · TestFlight, the Google Play internal testing track, Maestro to replay a journey.

**Test on physical hardware · Mobile gesture, keyboard or sensor** · Exercise the release candidate on a low-end supported physical device. Complete the flow one-handed with the relevant native controls. Record device model, OS version and test limits.

**Test case** · Rotate a real phone mid-scan. The viewfinder realigns and the test code produces a single result.

**Test tools** · Xcode · Android Studio

<a id="mobile7"></a>

## Secure storage

*Token, key, sensitive data on the device*

**Guarantee** · Secrets go in the system secure store (Keychain on iOS, Keystore on Android), not in ordinary storage. Decide what survives a reinstall or an account switch.

**Proof** · Reinstall, account switch, restore from a phone backup.

**What can go wrong** · On iOS, the Keychain survives uninstalling: after a reinstall, you end up logged in to an old account, for example that of someone else who shared the device.

**Example** · On first launch after install, the app wipes the tokens left in the secure store before showing anything.

**Tools** · `expo-secure-store` or `react-native-keychain`.

**Protect session credentials · Persistent mobile session** · Keep tokens in secure OS storage. Exclude them from logs and clear them on sign-out. Check logs and preferences for a dummy token and confirm its absence. Sign out and restart to verify the session stays closed.

**Test case** · Use a test session with a unique marker, then trigger a network error. The marker should stay out of the exported diagnostic report.

**Test tools** · Console · Logcat

<a id="mobile8"></a>

## Permissions at the right time

*Notifications, camera, contacts, location*

**Guarantee** · Ask for the permission when the user sees the point of it, not at launch. Respect a refusal and offer another path.

**Proof** · Permission denied, granted then revoked in settings, never requested.

**What can go wrong** · The app asks for notifications as soon as it opens. The user declines, and the system stops letting the app ask: after the first refusal on iOS, after two refusals on Android 11 and later (Android 13 and later for notifications).

**Example** · The notification prompt comes after the first order: "Get notified when it ships?"

**Tools** · `expo-notifications`, `react-native-permissions`.

**Request permission in context · Sensor access** · Request permission at the point of use. Offer another way to finish if access is denied or revoked. Test initial denial and later revocation. Complete the flow through the fallback in both cases.

**Test case** · Deny location access when opening the map. City search remains available and another permission prompt never blocks typing.

**Test tools** · Maestro · XCUITest

<a id="mobile9"></a>

## Deep links

*Link that opens a screen of the app*

**Guarantee** · A link works whether the app is open or closed, the user logged in or not. Without the app, it opens a fallback web page; reaching the intended screen after install needs a deferred deep link, which universal links do not provide. Its content is treated as external input, and therefore validated.

**Proof** · All four cases tried: app open, closed, not installed, user logged out.

**What can go wrong** · The shared link opens the home screen instead of the intended page, or crashes if the user is not logged in.

**Example** · The link is set aside during login, then opened once the user is identified and their access is verified.

**Tools** · Universal Links on iOS, App Links on Android, Expo Router linking configuration. A deferred deep link service (Branch, Adjust, AppsFlyer) for the "not installed yet" case.

**Route deep links to the right screen · Deep link** · Validate the destination and preserve it across sign-in. Provide a web fallback when the app is absent. Test with the app running, closed and absent. Verify one destination after sign-in and the web fallback without the app.

**Test case** · Open an invite to a deleted project while the app is closed. After sign-in, a message explains why it is unavailable and offers a way back to projects.

**Test tools** · xcrun simctl · adb
