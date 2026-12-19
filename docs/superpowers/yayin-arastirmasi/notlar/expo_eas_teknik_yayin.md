# Expo (SDK 58) + EAS: technical path from Expo Go to Google Play (as of 2026-11)

Project context checked locally (2026-11-13): `expo ~58.0.23`, `react-native 0.88.1`, `react-native-reanimated 4.7.1`, `@shopify/react-native-skia 2.14.0`, `react-native-pager-view 9.0.7`. `app.json` has `version: "1.0.0"`, an `android.adaptiveIcon` (foreground/background/monochrome), a splash config through the `expo-splash-screen` plugin, and **no `android.package` and no `android.versionCode`**. There is **no `eas.json`** yet. Development is on Windows.

Naming note: in late 2026 Expo pages call the services "Expo Build" and "Expo Update (formerly EAS Update)" ([pricing](https://expo.dev/pricing), [EAS Update intro](https://docs.expo.dev/eas-update/introduction/)). The CLI is still `eas` (`eas build`, `eas submit`, `eas update`).

## 1. From Expo Go to a standalone build: app config changes and the package name

### Takeaway
A store build needs `android.package` in app.json (permanent once published) and a version/versionCode scheme. The icon, adaptive icon and splash this project already has carry over into the native build through Continuous Native Generation (CNG).

### Cited Findings
- `android.package` is a reverse-DNS identifier: "You make it up, but it needs to be unique on the Play Store." It becomes `applicationId` in `android/app/build.gradle` and appears in the manifest. — [Expo app config v58](https://docs.expo.dev/versions/v58.0.0/config/app/)
- Permanence: "Once you publish your app, you should never change the application ID. If you change the application ID, Google Play Store treats the upload as a completely different app." New versions must use the same application ID **and** signing certificate. — [Android: configure app module](https://developer.android.com/build/configure-app-module)
- Application ID naming rules: at least two segments (one or more dots); each segment starts with a letter; only `[a-zA-Z0-9_]` (no hyphens). — [Android: configure app module](https://developer.android.com/build/configure-app-module)
- `android.versionCode` is "Version number required by Google Play. Increment by one for each release. Must be a positive integer." `version` maps to `versionName`, and `android.version` overrides the root `version`. — [Expo app config v58](https://docs.expo.dev/versions/v58.0.0/config/app/)
- `android.adaptiveIcon.foregroundImage` overrides `icon` and `android.icon`. `backgroundImage` must match the foreground image's dimensions. `monochromeImage` is used for themed icons on Android 13+. `backgroundColor` defaults to `#FFFFFF`. — [Expo app config v58](https://docs.expo.dev/versions/v58.0.0/config/app/)
- `submit` requires `android.package` in app.json. — [Expo submit Android](https://docs.expo.dev/submit/android/)

### Inferences
- The project must add `"android": { "package": "..." }` before its first `eas build`. Hyphens are not allowed, so a name like `com.<owner>.baristarehberi` fits; `barista-rehberi` does not. The choice is irreversible after the first Play upload.
- Because `ios/` and `android/` are not committed (CNG), the EAS build server runs prebuild from app.json. The existing icon and splash config will be used. Nothing needs hand-editing in native folders, which fits the AGENTS.md rule.

### Gaps
- I did not verify whether SDK 58 app config marks any icon or splash fields as deprecated.

## 2. EAS Build: eas.json profiles, commands, free-tier limits, local builds

### Takeaway
Run `eas build:configure`, which generates development, preview and production profiles. Make `preview` an internal APK and leave `production` producing an AAB, then run `eas build -p android --profile production`. On the free plan, cloud builds come from a low-priority queue with a 45-minute timeout and a 15-Android-build allowance. Local `--local` builds are **not supported on Windows**.

### Cited Findings
- `eas build:configure` generates the following (preview `buildType: apk` is the documented recommendation, "Android .apk is recommended for preview"):
  ```json
  { "build": {
      "development": { "developmentClient": true, "distribution": "internal" },
      "preview": { "distribution": "internal" },
      "production": {} } }
  ```
  Production Android builds are `.aab` by default. Setting `"android": {"buildType": "apk"}` is possible but would not be submittable. — [eas.json reference](https://docs.expo.dev/build/eas-json/)
- `"distribution": "internal"` makes the default Android gradle command produce an APK instead of an AAB. "AABs must be distributed through the Play Store." — [Internal distribution](https://docs.expo.dev/build/internal-distribution/)
- Production command: `eas build --platform android --profile production`. The default production profile produces the .aab that Play submission requires. Build plus submit: `eas build --platform android --auto-submit`. — [Expo submit Android](https://docs.expo.dev/submit/android/)
- Free plan: "15 Android and 15 iOS builds", "Low-priority queue" (peak waits can exceed 90 minutes), "45-minute build timeout", "Send updates to 1K MAUs", "Submit to app stores". — [expo.dev/pricing](https://expo.dev/pricing)
- Local builds (`eas build --local`) run on macOS and Linux only: "we do not officially test against this platform and do not support Windows for local builds". WSL may work but is not tested. They require your own Android SDK and NDK; caching is not supported; eas.json `node`/`ndk`/`image` settings are ignored; "Secret" env vars are unavailable. Alternatives are `npx expo run:android` (dev), `npx expo prebuild` then build in Android Studio, and the "Create a production build locally" guide. — [Local builds](https://docs.expo.dev/build-reference/local-builds/)

### Inferences
- For this Windows-only setup, the cloud build is the practical route. 15 Android builds is enough for a few preview APKs plus production AABs, but each one counts, so iterate in Expo Go or development mode first.
- Building `development` (dev client) profiles is unnecessary while the app stays Expo Go compatible. Preview APK and production AAB are enough for the first release.

### Gaps
- The pricing page does not say explicitly whether the 15 builds reset monthly. Expo has historically described it as per month, but I did not confirm that on the 2026 page.

## 3. App signing: Play App Signing, upload key vs app signing key, EAS-managed credentials

### Takeaway
EAS generates and stores the Android keystore remotely on the first build. That keystore becomes the **upload key**. Play App Signing, the default, holds the real app signing key. Download a backup of the EAS keystore. A lost upload key can be reset through Google support, and the new key becomes valid after a 72-hour wait.

### Cited Findings
- `eas build` signs with the keystore associated with the app. Never commit it: "Under no circumstances should you check it into your repository." — [Expo app credentials](https://docs.expo.dev/app-signing/app-credentials/)
- Play App Signing is the default. On first release you see "Google is protecting your app signing key" and press Continue. You upload an artifact signed with the upload certificate, and Google re-signs it with the app signing certificate. From EAS's perspective there is no difference between the keys. — [Expo app credentials](https://docs.expo.dev/app-signing/app-credentials/)
- Backup: run `eas credentials`, choose Android and the profile, then download the credentials from EAS into `credentials.json` (with the keystore file). — [Expo app credentials](https://docs.expo.dev/app-signing/app-credentials/)
- If the upload key is lost or compromised: take `keyAlias` from credentials.json, run `keytool -export -rfc` to produce a PEM, and submit it through Google's upload key reset form. The new upload certificate becomes valid 72 hours later. Under the old (pre-Play App Signing) model, a lost keystore was unrecoverable. — [Expo app credentials](https://docs.expo.dev/app-signing/app-credentials/)
- Play Console's Play App Signing article covers key management, registering SHA fingerprints with API providers, key upgrades and upload key resets. — [Play App Signing help](https://support.google.com/googleplay/android-developer/answer/9842756)
- Internal-distribution builds reuse an existing keystore if the package name matches; otherwise EAS generates one. — [Internal distribution](https://docs.expo.dev/build/internal-distribution/)

### Inferences
- For later (Aşama 5, Google Sign-In / Firebase): OAuth clients need the **app signing key** SHA-1 from Play Console (App integrity) for Play-installed builds, plus the upload/EAS key SHA-1 for preview APKs. This follows from the two-key model above; the Play help page lists "registering fingerprints with API providers" as a topic.
- Keep `credentials.json` and the keystore out of git (add to `.gitignore`) and store them in a password manager or offline backup.

### Gaps
- The Expo page does not cover reset when no copy of the keystore exists at all. In that case you would need Google support's reset flow with a newly generated key; I did not find this documented.

## 4. First upload and `eas submit`: service account, tracks

### Takeaway
As of the current docs (page modified 2026-11-02), `eas submit` works for the **first** submission too and creates the first release on the internal testing track. The older requirement to upload the first AAB manually in Play Console is now described as optional. A Google Cloud service account JSON key is required, and it is stored per application identifier on Expo.

### Cited Findings
- "the default `eas submit` command works out of the box" for a first submission. It creates the first release on the **internal testing** track. Manual first upload is offered as an alternative ([manual guide](https://docs.expo.dev/submit/android-manual/)). — [Expo submit Android](https://docs.expo.dev/submit/android/)
- Service account setup: create the key per [expo.fyi/creating-google-service-account](https://expo.fyi/creating-google-service-account), then upload it either in the Expo dashboard (Credentials → Android app identifier → Service credentials → "Google service account key for Expo Submit") or via `eas credentials --platform android` → production → Google Service Account → "Set up a Google Service Account Key for Play Store Submissions". One key per Android application identifier; keys can be reused across apps. — [Expo submit Android](https://docs.expo.dev/submit/android/)
- eas.json submit options: `track` (default internal), `releaseStatus: "draft"` to upload without rolling out, and `serviceAccountKeyPath` for CI. In `--non-interactive` mode without an assigned key, submit fails with "Google Service Account Keys cannot be set up in --non-interactive mode." — [Expo submit Android](https://docs.expo.dev/submit/android/)
- Commands: `eas submit --platform android`, `eas submit -p android --profile production` (CI with `EXPO_TOKEN`), or the workflow `.eas/workflows/submit-android.yml` with `eas workflow:run submit-android.yml`. — [Expo submit Android](https://docs.expo.dev/submit/android/)

### Inferences
- Older guidance (widely repeated in tutorials) said the first AAB had to be uploaded manually because the Play Developer API could not create an app's first release. Treat that as superseded by the 2026 Expo docs. If `eas submit` still fails on a brand-new app, the documented fallback is manual upload of the AAB that `eas build` produced.
- The app entry (with the same package name) must still be created in Play Console before any submit. Store listing, content rating and data safety forms are separate and in another researcher's scope.

### Gaps
- I did not fetch expo.fyi/creating-google-service-account, so the exact 2026 Play Console permission steps (user invited with release permissions) are not verified here.
- The exact date when Expo dropped the "first upload must be manual" requirement was not found.

## 5. Version management: versionCode vs versionName, autoIncrement, appVersionSource remote

### Takeaway
Use `"cli": { "appVersionSource": "remote" }` together with `"autoIncrement": true` on the production profile. EAS then owns versionCode, and you bump `version` (versionName) by hand per user-facing release.

### Cited Findings
- `version` is the user-facing version (`versionName`), which you update yourself. `android.versionCode` is the developer-facing build number, which can be auto-incremented to avoid duplicate-version rejections. — [App versions](https://docs.expo.dev/build-reference/app-versions/)
- "The `remote` version source is the recommended behavior from EAS CLI version `12.0.0`." With remote, "the build version values stored in app config are ignored and not updated." With local, project files are the source of truth and EAS "doesn't write to the project", so autoIncrement changes must be committed. — [App versions](https://docs.expo.dev/build-reference/app-versions/)
- `autoIncrement` "does not support the `version` option"; it only handles build numbers. — [App versions](https://docs.expo.dev/build-reference/app-versions/)
- `eas build:version:set` seeds or syncs the remote counter (enter the last versionCode published to the store). `eas build:version:sync` pulls the remote values into the local project. — [App versions](https://docs.expo.dev/build-reference/app-versions/)

### Inferences
- Suggested eas.json for this project:
  ```json
  { "cli": { "appVersionSource": "remote" },
    "build": {
      "preview": { "distribution": "internal", "android": { "buildType": "apk" } },
      "production": { "autoIncrement": true } },
    "submit": { "production": { "android": { "track": "internal", "releaseStatus": "draft" } } } }
  ```
  `releaseStatus: "draft"` and the track are optional (see section 4). Do not add `android.versionCode` to app.json under remote, because it would be ignored.

### Gaps
- Whether `eas build:configure` in 2026 writes `appVersionSource: "remote"` by default was not confirmed.

## 6. Target API level requirements (2025–2026) and Expo SDK 58

### Takeaway
Since **31 Aug 2026**, new apps and updates must target **API 36 (Android 16)**; extensions run to 1 Nov 2026. Expo SDK 58 targets API 36 and compiles against 37, so this project meets the requirement without changes.

### Cited Findings
- "Starting August 31 2026: New apps and app updates must target Android 16 (API level 36) or higher to be submitted to Google Play." Existing apps must target API 35+ to stay available to new users on newer OS versions. An extension to November 1, 2026 could be requested. — [Android target SDK](https://developer.android.com/google/play/requirements/target-sdk)
- The prior requirement (API 35 for new apps and updates, from 31 Aug 2025) is superseded by the 2026 rule. This is inferred from the same page's yearly cadence; the 2025 text itself was not fetched.
- Expo SDK 58 version table: "| 58.0.0 | 7+ | 37 | 36 | 16.4+ | 26.4+ |", meaning Android 7+ minimum, compileSdk 37, targetSdk 36. — [Expo SDK 58 reference](https://docs.expo.dev/versions/v58.0.0/)
- SDK 58 was released 2026-10-15 with React Native 0.88. R8 minification is now on by default in release builds (`android.enableMinifyInReleaseBuilds=true`); opt out via `expo-build-properties`. — [SDK 58 changelog](https://expo.dev/changelog/sdk-58) (release date 2026-10-15 from a search snippet of that page, not from the fetched text)
- New Expo Go supports only SDK 58. — [SDK 58 changelog](https://expo.dev/changelog/sdk-58)

### Inferences
- **R8 risk:** Expo Go never runs R8, so the first time minification touches this app is the EAS release build. Libraries with native or reflection code (Skia, Reanimated, pager-view) are expected to ship their own ProGuard rules. Still, a smoke test of the preview APK is needed. Preview builds are release builds, so they also run R8. If a crash points to missing classes, the opt-out above is the quick fix.
- No `expo-build-properties` override of the SDK levels is needed.

### Gaps
- I did not fetch the 2025 Play policy page, so the superseded dates are stated from the pattern, not quoted.

## 7. Testing a production-like build on the phone (preview APK) vs Expo Go

### Takeaway
Build `eas build -p android --profile preview`, then open the URL or QR code on the phone and install the APK. This is a minified release build with no dev mode, which Expo Go cannot show. Before spending a build, `npx expo start --no-dev --minify` in Expo Go approximates production JS performance.

### Cited Findings
- Internal distribution provides "a URL that allows them to install the app directly to their device". APKs install over USB or web download "once the user accepts the security warning for installing an app that has not gone through Play Store review". Internal build URLs are public to anyone with the link by default; you can require Expo sign-in by disabling "Unauthenticated access to internal builds". — [Internal distribution](https://docs.expo.dev/build/internal-distribution/)
- "Your app runs slower in development mode." Production mode "minifies your code and better represents the performance your app will have on end users' devices". Use `npx expo start --no-dev --minify` (`__DEV__` false). Console logs don't reach the terminal in production mode; use native device logs. — [Development mode](https://docs.expo.dev/workflow/development-mode/)

### Inferences
- Things that differ in a standalone build and need checking on the phone:
  - the real app icon, adaptive icon and splash (Expo Go shows its own);
  - the app's own package, so kv-store/SQLite data starts empty and Expo Go test records do not carry over;
  - R8 minification;
  - the `scheme` deep links.
- If a development build later exists, an installed preview APK with the same package name may conflict. Use a separate package or variant for dev builds; that concern belongs to Aşama 5.

### Gaps
- No Expo doc fetched that lists Expo Go vs standalone differences in one place.

## 8. EAS Update (OTA) after release

### Takeaway
OTA can replace JS, styling, images, copy and translations for builds with a matching `runtimeVersion`. It cannot change native code, dependencies, permissions or the SDK version; those need a new AAB. Google Play policy forbids apps updating themselves outside Play but exempts code run in a VM or interpreter (e.g., JavaScript). Expo additionally says behavior changes should respect store review rules. The free tier covers 1K MAUs.

### Cited Findings
- Expo Update updates "non-native pieces (such as JS, styling, and images)", with copy, translations, UI styling and screen layouts given as good candidates. It cannot update native code or native dependencies, permissions, the Expo SDK version, or "anything that requires a new app binary". Updates must follow platform rules, which "usually means changes to your app's behavior need to be reviewed". An MAU is one installation that downloads at least one update in the billing cycle. — [EAS Update intro](https://docs.expo.dev/eas-update/introduction/)
- Runtime version "guarantees compatibility between a build's native code and an update". Policies:
  - `appVersion`: bumps with `version`. Forgetting to bump the version risks a mismatch.
  - `fingerprint`: the strictest; bumps whenever anything native-affecting changes.
  - a custom string;
  - `nativeVersion` and `sdkVersion` (listed in the app config).

  "any time native code is updated, we're required to make a new build before publishing an update." — [Runtime versions](https://docs.expo.dev/eas-update/runtime-versions/); [Expo app config v58](https://docs.expo.dev/versions/v58.0.0/config/app/)
- Setup: `eas update:configure`, then rebuild ("you'll need to make new builds"). Publish with `eas update --channel production`. The update applies on the second cold launch. Channels live in eas.json. — [Send OTA updates](https://docs.expo.dev/deploy/send-over-the-air-updates/)
- Play Device and Network Abuse policy: an app "may not modify, replace, or update itself using any method other than Google Play's update mechanism" and may not "download executable code (such as dex, JAR, .so files)" from outside Play. The restriction does not cover code running in "a virtual machine or an interpreter where either provides indirect access to Android APIs" (JavaScript in a webview or browser is the example). — [Play: Device and Network Abuse](https://support.google.com/googleplay/android-developer/answer/9888379?hl=en)
- Free plan: "Send updates to 1K MAUs". — [expo.dev/pricing](https://expo.dev/pricing)

### Inferences
- `expo-updates` is not in the project's dependencies yet. OTA must be configured **before** the first production build, because only builds that contain expo-updates can receive updates. A later decision means waiting for a binary update to propagate.
- Shipping JS bug fixes and recipe or text corrections by OTA fits the interpreter carve-out, but new features that change app behavior should go through a Play release.
- Catalog content lives in JS here, so recipe additions could ship OTA. Photos bundled as assets are also updatable, which would add to update download size.

### Gaps
- The default runtimeVersion policy for SDK 58 when `eas update:configure` runs was not stated on the pages fetched.
- No Google statement found that explicitly names React Native / Expo OTA as compliant. The compliance reading relies on the general interpreter exception.

## 9. Pre-launch report and Android vitals

### Takeaway
Uploading an AAB triggers an automatic pre-launch report where capacity permits. A Firebase Test Lab Robo crawler tests on real devices for stability, Android compatibility, performance, accessibility and security, usually within an hour. Crashes found there don't count toward vitals.

### Cited Findings
- "Pre-launch reports are automatically generated when you upload an app bundle or APK"; "Where capacity permits, these run automatically on app bundle upload, or when saving a production release." Checks cover stability, Android compatibility, performance and accessibility issues. The crawler explores for several minutes (typing, tapping, swiping) on phones, tablets, Wear OS and Chromebooks running Android 9+. Results usually arrive within an hour; if one is incomplete after 2 days, re-upload. Test-account credentials can be set; they only work with standard Android widgets, not OpenGL-rendered or WebView controls. — [Play: pre-launch report](https://support.google.com/googleplay/android-developer/answer/9842757?hl=en)
- The report is powered by the Firebase Test Lab Robo test, grouped into Stability, Performance, Accessibility, and Security and trust. Crashes from pre-launch tests don't affect crash statistics. Robo scripts and up to 3 deep links can steer the crawler. — [Play Console pre-launch reports overview](https://play.google.com/console/about/pre-launchreports/); [Firebase: Beyond pre-launch reports](https://firebase.google.com/docs/test-lab/test-lab-play)

### Inferences
- The crawler sees Skia-drawn canvases as opaque pixels and cannot reason about them; accessibility warnings (touch target size, contrast, missing labels) on regular RN views are the likely findings worth fixing.
- With no Crashlytics in the first release (per the project plan), Play Console's Android vitals (crash/ANR rates) and the pre-launch report are the only crash signals.

### Gaps
- I did not fetch the Android vitals help page, so bad-behavior thresholds (user-perceived crash/ANR rates) are not cited here.

## 10. App size and 16 KB page size

### Takeaway
Play limits each AAB base module to a 200 MB compressed download, which is far above what this app needs. The 16 KB page-size requirement applies because Hermes, Reanimated, Skia and others ship `.so` files. Play blocks non-compliant **updates from 1 Feb 2027**. SDK 58's toolchain is expected to be compliant, but verify on the built artifact.

### Cited Findings
- Size limits are on the compressed download: base module 200 MB, each feature module 200 MB, asset packs 1.5 GB, total 4 GB. Uploads where any possible download exceeds 200 MB fail. Legacy APK publishing is capped at 100 MB. — [Play: app size limits](https://support.google.com/googleplay/android-developer/answer/9859372); [AAB FAQ](https://developer.android.com/guide/app-bundle/faq)
- "all apps targeting Android 15 (API level 35) and higher must support 16 KB memory page sizes on 64-bit devices on Google Play. Starting February 1, 2027, if your app updates don't support 16 KB memory page sizes, you won't be able to release these updates." Any app using NDK libraries directly or through an SDK is affected. — [Android 16 KB page sizes](https://developer.android.com/guide/practices/page-sizes)
- With AGP 8.5.1+ and NDK r28+ (16 KB aligned by default) plus 16 KB-compatible prebuilts, "your app is 16 KB compatible by default". To verify: run `bundletool dump config --bundle=app.aab | grep alignment` (expect `PAGE_ALIGNMENT_16K`), `zipalign -c -P 16 -v 4 app.apk`, or APK Analyzer's Alignment column. Non-compliant apps on 16 KB devices run in a "backcompat mode" with a warning. — [Android 16 KB page sizes](https://developer.android.com/guide/practices/page-sizes)
- The earlier deadline (1 Nov 2025 for new apps and updates, with extensions) appears superseded: the current page states the update-blocking date as 1 Feb 2027. This is inferred from the page text; the earlier announcement was not fetched.

### Inferences
- Size: 29 recipe photos already converted to WebP plus Skia and fonts should stay far below 200 MB. Play splits the AAB per ABI and density, so the user download is smaller than the AAB.
- The Play Console App bundle explorer shows 16 KB compliance warnings after upload (per the figure on the Android page). Checking that is a cheap step after the first internal-track upload.

### Gaps
- I found no Expo statement in the pages fetched that explicitly confirms SDK 58 / RN 0.88 builds are 16 KB aligned. Recent RN versions are generally reported as compliant, but that is not cited here.
- The 2025-era deadline history (Nov 2025 date and extension to May 2026) was not verified from a primary source.
