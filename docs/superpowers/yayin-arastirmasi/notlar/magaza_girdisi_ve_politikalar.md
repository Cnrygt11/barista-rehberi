# Google Play store listing assets and App content declarations for "Barista Rehberi" (as of 2026-11)

App profile used for the "correct answers" below: free, Android only, Expo SDK 58 / React Native 0.88, no ads, no IAP, no accounts, offline, no network calls, all user data (inventory, shopping list, completion history) in on-device `expo-sqlite/kv-store`, bilingual TR/EN.

Local project facts checked during this research (not web-sourced, from the repo on 2026-11-13):
- `npx expo config --type introspect` resolves `android.permissions` to `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE`, `INTERNET` (Expo default template; `app.json` declares no permissions itself).
- Library `AndroidManifest.xml` files under `node_modules` additionally declare: `ACCESS_NETWORK_STATE`, `ACCESS_LOCAL_NETWORK`, `MODIFY_AUDIO_SETTINGS` (expo-audio), `VIBRATE` (haptics), `SYSTEM_ALERT_WINDOW` (typically a debug-only manifest in React Native).
- No library manifest in `node_modules` declares `com.google.android.gms.permission.AD_ID`. No Firebase / analytics / crash-reporting SDK is installed.
- `expo-audio` is installed but its config plugin is NOT in `app.json` `plugins`; the plugin (if added) would add `android.permission.RECORD_AUDIO` by default (`recordAudioAndroid = true` in `expo-audio/plugin/build/withAudio.js`).

## 1. Store listing assets, exact specs, and metadata policy

### Takeaway
App name 30 chars, short description 80, full description 4,000; icon 512x512 32-bit PNG with alpha ≤1 MB; feature graphic 1024x500 JPEG/24-bit PNG (no alpha); 2–8 phone screenshots, 320–3840 px, max 2:1 aspect, recommended ≥4 at 1080x1920. Metadata must avoid ranking/price/promo claims, emojis, ALL CAPS, keyword repetition and anonymous testimonials.

### Cited Findings
- Text limits: App name 30 characters (one localized name per language), short description 80, full description 4,000; limits apply to both full-width and half-width characters. A contact email address is required; website recommended, phone optional. — [Play Console Help: Create and set up your app's store listing](https://support.google.com/googleplay/android-developer/answer/9859152)
- Metadata policy restates: "Your app title must be 30 characters or less." — [Play Policy: Metadata](https://support.google.com/googleplay/android-developer/answer/9898842)
- App icon: 32-bit PNG with alpha, 512 x 512 px, max 1024 KB, must meet Google Play icon design specifications; no badges or text suggesting ranking, price or Play categories. — [Play Console Help: Add preview assets](https://support.google.com/googleplay/android-developer/answer/9866151)
- Short description: 80 characters; no emojis, line breaks, emoticons, repeated punctuation or symbols; periods only if multiple sentences; no capitalization for emphasis. — [Add preview assets](https://support.google.com/googleplay/android-developer/answer/9866151)
- Feature graphic: JPEG or 24-bit PNG (no alpha), 1024 x 500 px; keep key elements away from cutoff zones; alt text ≤140 characters. — [Add preview assets](https://support.google.com/googleplay/android-developer/answer/9866151)
- Screenshots: minimum of 2 screenshots (across device types) to publish; JPEG or 24-bit PNG (no alpha); min dimension 320 px, max 3840 px; longer side ≤ 2x shorter side; up to 8 per device type. Recommended for apps: at least 4 screenshots at minimum 1080 x 1920 (9:16 portrait) or 1920 x 1080 (16:9); taglines ≤20% of the image. — [Add preview assets](https://support.google.com/googleplay/android-developer/answer/9866151)
- Tablet / Chromebook screenshots (optional unless targeting large screens for featuring): minimum 4, each side 1,080–7,680 px, 16:9 landscape or 9:16 portrait. — [Add preview assets](https://support.google.com/googleplay/android-developer/answer/9866151)
- Preview video (optional): YouTube URL (not playlist/channel, no timecode), public or unlisted, monetization/ads off, not age-restricted, embeddable; autoplays muted for up to first 30 s; show the real app in first 10 s. — [Add preview assets](https://support.google.com/googleplay/android-developer/answer/9866151)
- Metadata prohibitions in title, icon, developer name: no text/images indicating store performance or ranking (examples "App of the year", "#1", "Best of Play 20XX", "Popular"); no price/promotional content ("10% off", "free for limited time only"); no Google Play program references ("Editor's choice", "New"). — [Play Policy: Metadata](https://support.google.com/googleplay/android-developer/answer/9898842)
- "Don't use emojis, emoticons, or repeated special characters in these metadata elements." "Avoid ALL CAPS unless it is part of your brand name." "Don't use repetitive keywords or deceptive claims like 'best game ever.'" "Avoid using repetitive or unrelated keywords or references." Unattributed or anonymous user testimonials in the description are not allowed. — [Play Policy: Metadata](https://support.google.com/googleplay/android-developer/answer/9898842)

### Inferences
- "Barista Rehberi" (15 chars) fits the 30-char limit; English listing name e.g. "Barista Guide" also fits. Avoid suffixes like "– En İyi Kahve Tarifleri" / "Best Coffee Recipes".
- The project's `assets/images/icon.png` is the launcher icon; Play needs a separate 512x512 PNG export. Feature graphic must be produced from scratch (no alpha).
- Plan 4–8 portrait 1080x1920 (or the phone's native 9:16-ish capture, as long as ≤2:1) screenshots per language. Typical modern phone captures (e.g. 1080x2400 = 2.22:1) EXCEED the 2:1 limit and must be cropped/padded.
- "Free" as a plain word is not listed as banned, but promotional price phrasing is; safest to keep "ücretsiz/free" out of the title and icon.

### Gaps
- Exact "icon design specifications" (shape, no rounded-corner pre-masking, shadow rules) are on a separate page not fetched here.

## 2. Multi-language store listings (Turkish + English)

### Takeaway
Pick one default language (e.g. tr-TR), then add en-US via Manage translations; each language gets its own text, and optionally its own graphics (otherwise default-language graphics are shown). Users in untranslated locales see the default listing or an automated translation.

### Cited Findings
- Add translations via Store listing > Manage translations > Select languages > Apply and Save; paid human translation from third-party vendors is available in Play Console. — [Play Console Help: Translate and localize your app](https://support.google.com/googleplay/android-developer/answer/9844778)
- Play Console offers a free machine translation service for store listing / in-app products, "not reviewed or approved by humans"; limited to about 10 languages (examples: Arabic, French (France), German, Japanese, Spanish (Spain), Thai). — [Translate and localize your app](https://support.google.com/googleplay/android-developer/answer/9844778)
- "If you add text translations without localized graphic assets, your app's graphic assets show from the default language." — [Translate and localize your app](https://support.google.com/googleplay/android-developer/answer/9844778)
- For languages without a translation, users can view the default-language listing or "choose to view an automated translation of your app's page" (not available in Armenian, Raeto-romance, Tagalog, Zulu). — [Translate and localize your app](https://support.google.com/googleplay/android-developer/answer/9844778)
- App name can be localized: one localized name per language. — [Store listing help](https://support.google.com/googleplay/android-developer/answer/9859152)

### Inferences
- Since the app is bilingual, write both listings by hand (tr-TR default, en-US translation) and upload separate TR and EN screenshot sets, because the app UI language follows the device; otherwise English users would see Turkish screenshots.
- Machine translation is unnecessary and its language list may not even include Turkish/English as targets.

### Gaps
- Whether to choose tr-TR vs en-US as default depends on target market; not a policy question.

## 3. Privacy policy

### Takeaway
Mandatory for every app, including ones that collect nothing; must be linked in the Play Console field AND inside the app, on a public, active, non-geofenced, non-editable HTML page (no PDF) that names the app/developer, gives contact info, and states data practices, security, retention and deletion.

### Cited Findings
- "You must link to a privacy policy on your store listing and within your app" — applies even if the app doesn't access sensitive data or target children. URL must be active, publicly accessible, http/https with valid SSL, reachable worldwide without geofencing or login; must be a standard non-editable webpage, PDF or downloadable file doesn't qualify; must apply specifically to your app. — [Play Console Help: Prepare your app for review (App content)](https://support.google.com/googleplay/android-developer/answer/9859455)
- User Data policy: required contents are developer information and a privacy point of contact or inquiry mechanism; types of personal and sensitive user data accessed, collected, used, shared and with which parties; secure data handling; data retention and deletion policy. Must be clearly labeled as a privacy policy; "publicly accessible and non-geofenced URL (no PDFs)"; the entity named in the store listing must appear in the policy or the app must be named. Apps that don't access personal or sensitive data still need to submit a privacy policy. — [Play Policy: User Data](https://support.google.com/googleplay/android-developer/answer/10144311)
- A privacy policy link is "required to complete the Data safety form and have your data safety information shown to users." — [Play Console Help: Data safety section](https://support.google.com/googleplay/android-developer/answer/10787469)
- Hosting in practice: many published Play apps host privacy policies on GitHub Pages (e.g. [jopeymonster.github.io/privacy](https://jopeymonster.github.io/privacy), [rohitgarg19.github.io](https://rohitgarg19.github.io/pages/privacy.html)) and Google Sites (e.g. [sites.google.com/view/gridzensudoku](https://sites.google.com/view/gridzensudoku), effective 2026-06-21). A GitHub Pages–hosted policy notes GitHub "may collect standard server logs (IP address, user agent, timestamps)" — [fossify.org/privacy](https://www.fossify.org/privacy/)

### Inferences
- GitHub Pages (`cnrygt11.github.io/...`, HTTPS, public) and Google Sites both satisfy every stated technical requirement (public, active, HTTPS, non-geofenced, non-editable HTML, not PDF). A Google Docs link is risky (editable/download, an example in search results was a PDF export). A raw GitHub file/README view is weaker than a rendered Pages site.
- Suggested content for this app (TR + EN on one page, or two pages): app name "Barista Rehberi" and developer name as shown on Play; contact email; statement that the app collects, transmits and shares no personal data; that inventory, shopping list and completion history are stored only on the device and removed by uninstalling or clearing app data; no ads, no analytics, no crash reporting, no third-party SDKs that collect data; no accounts; children's statement; effective date and change notice. The in-app link can live on the Settings/Ayarlar screen (opening the URL in browser is an outbound navigation, not data collection).
- Keep the policy and the Data safety answers consistent; the policy must be updated before Google Sign-In ships (section 8).

### Gaps
- No Google document explicitly names GitHub Pages or Google Sites as accepted/rejected; acceptance is inferred from the generic requirements and observed live apps.
- Superseded rule: before the Data safety rollout (2021–2022), a privacy policy was required only for apps handling personal/sensitive data or permissions. I did not fetch a primary source for the exact cut-over date (Data safety enforcement was mid-2022 from memory; unverified here).

## 4. Data safety form for a no-collection, on-device-only app

### Takeaway
The form is mandatory even with zero collection. Data that never leaves the device is not "collected," so this app answers "No" to "Does your app collect or share any of the required user data types?", which yields "No data collected / No data shared" on the listing. A privacy policy URL is still required.

### Cited Findings
- "Collect" means transmitting data from your app off a user's device; data sent by SDKs counts as your app's collection. — [Data safety help](https://support.google.com/googleplay/android-developer/answer/10787469)
- Data "only processed locally on the user's device and not sent off device does not need to be disclosed"; developers "do not have to declare data access as collection if it occurs solely on the user's device." — [Data safety help](https://support.google.com/googleplay/android-developer/answer/10787469)
- Ephemeral processing (data only in memory) is still declared on the form but may be hidden from the public listing; profiling/ads use cannot be ephemeral. — [Data safety help](https://support.google.com/googleplay/android-developer/answer/10787469)
- All developers "must complete this form and provide a link to their privacy policy," and the form can indicate no user data is collected or shared. — [Data safety help](https://support.google.com/googleplay/android-developer/answer/10787469)
- Crash logs are a listed data type ("Crash log data from your app"); if an SDK sends data off device, it must be declared even if third-party code. — [Data safety help](https://support.google.com/googleplay/android-developer/answer/10787469)
- Data deletion questions: no prescribed mechanism; the deletion badge is available if you auto-delete/anonymize within 90 days or let users request deletion. — [Data safety help](https://support.google.com/googleplay/android-developer/answer/10787469)
- A 2026 secondary guide states there is no "skip" option: no-data apps still declare explicitly. — [DEV Community: Google Play Data Safety Form 2026](https://dev.to/toty_cartooncartoon_c254/google-play-data-safety-form-2026-answers-that-wont-get-your-app-rejected-4bh8)

### Inferences
- Correct answers for Barista Rehberi v1: "Does your app collect or share any of the required user data types?" → No. Encryption-in-transit and deletion sub-questions are not applicable when nothing is collected (Console skips most of them). Account-creation question → app has no accounts.
- `INTERNET` / `ACCESS_NETWORK_STATE` being declared by the Expo template does not by itself constitute collection; what matters is actual off-device transmission, and the app makes none. Bundled Google Fonts (`@expo-google-fonts/*`) are packaged assets, not runtime downloads.
- Crash reporting: none installed now (Crashlytics deferred to Aşama 5), so "Crash logs" and "Diagnostics" are not declared. Adding Crashlytics/Sentry/EAS Observe later changes the answer to "collected" (App info and performance: Crash logs, Diagnostics; possibly Device or other IDs).
- Google Play's own install/vitals data collected by Android/Play itself is not the developer's collection (standard reading of the "your app transmits" definition).

### Gaps
- Exact current wording of every Console screen in 2026 was not directly observable (Console is authenticated).

## 5. Content rating questionnaire (IARC)

### Takeaway
Free, done in App content > Content rating: enter an email, choose a category, answer yes/no content questions, submit; IARC issues ratings per authority (ESRB, PEGI, USK, ClassInd, etc.). A recipe app with no violence, no user interaction, no sharing and no purchases should come out at the lowest tier (ESRB Everyone / PEGI 3 / IARC 3+).

### Cited Findings
- Steps: Policy > App content > Content rating > Start; enter email (for IARC correspondence); select category; complete questionnaire; review calculated ratings on Summary; Submit. One draft at a time; retake via "Start new questionnaire." Required for new apps and for updates that change answers. — [Play Console Help: Content ratings](https://support.google.com/googleplay/android-developer/answer/9859655)
- Authorities: ESRB (Americas), PEGI (Europe & Middle East), USK (Germany), ACB (Australia, games only), ClassInd (Brazil), GRAC (Korea, games only), Google Play Rating (Korea/Russia apps), IARC Generic elsewhere. — [Content ratings](https://support.google.com/googleplay/android-developer/answer/9859655)
- Misrepresentation can cause removal/suspension and rejected updates; "Refused classification" apps are removed in that territory. — [Content ratings](https://support.google.com/googleplay/android-developer/answer/9859655)
- Unrated apps may be removed from Google Play. — [App content overview](https://support.google.com/googleplay/android-developer/answer/9859455)
- PEGI 3: content suitable for all age groups. — [Google support via search summary](https://support.google.com/googleplay/android-developer/answer/188189)
- Rating authorities can override the calculated rating after review; the calculated rating on Summary may differ from what's shown. — [support.google.com/…/188189](https://support.google.com/googleplay/android-developer/answer/188189)

### Inferences
- Category: likely "Reference, News, or Educational" or "All Other App Types" (not Game). All content questions (violence, fear, sexuality, language, gambling, controlled substances, crude humour) → No. Interactive questions (users interact/communicate, share user-generated content, share location, digital purchases, unrestricted internet/web browser) → No. Expected result: Everyone / PEGI 3 / USK 0 / IARC 3+.
- Coffee/caffeine is not alcohol, tobacco or drugs; recipes do not reference alcohol (verify none of the 29 recipes, e.g. Irish coffee, contain alcohol; if any does, the "alcohol reference" question becomes Yes and may raise the rating).

### Gaps
- I could not retrieve the exact current question wording per category (Console-only). Expected rating is inference, not a Google-confirmed outcome.

## 6. Target audience and content; Families policy

### Takeaway
Choose age groups from 6 buckets; picking any group under 13 pulls the app under the Families policy (Families Self-Certified Ads SDKs, extra review, "appeal to children" scrutiny). Choosing 13+ (or 18+ only) avoids Families obligations; for this app 13–15, 16–17, 18+ (or 18+ only) is the simple, accurate choice.

### Cited Findings
- Age groups: 5 and under, 6–8, 9–12, 13–15, 16–17, 18 and over; multiple selections allowed. — [Play Console Help: Target audience and content](https://support.google.com/googleplay/android-developer/answer/9867159)
- Apps designed primarily for under-13s must follow the Families Policy; ads must use Families Self-Certified Ads SDKs; mixed audiences including children: same requirement for users of unknown age. Child/mixed apps eligible for Teacher Approved. — [Target audience and content](https://support.google.com/googleplay/android-developer/answer/9867159)
- If the app is not for children but the listing uses youthful elements (cartoon graphics, young characters), "Google Play may reject your app." — [Target audience and content](https://support.google.com/googleplay/android-developer/answer/9867159)
- 13–15 and 16–17 "may be considered to include children in some locales." If 18+ is the only group, Restrict Minor Access can be enabled; users determined under 18 "will not be able to search for, download or purchase the app." — [Target audience and content](https://support.google.com/googleplay/android-developer/answer/9867159)
- If children are in the target audience, the app must comply with Families policy requirements. — [App content overview](https://support.google.com/googleplay/android-developer/answer/9859455)

### Inferences
- Recommended: 13–15, 16–17, 18+ (or 16+/18+ if wanting to sidestep "children in some locales"). Selecting 18+ only with Restrict Minor Access would needlessly hide a harmless recipe app from teens; not recommended.
- Keep store art (illustrated barista scene) from looking like a children's cartoon to avoid an "appeals to children" flag; the warm "Bar tezgâhı" design is adult-styled.

### Gaps
- Turkey-specific age-of-consent nuances for 13–15 not researched.

## 7. Other App content declarations

### Takeaway
Besides privacy policy, Data safety, content rating and target audience, every app answers: Ads (No), App access (all functionality available without login), Advertising ID (No), Government apps (No), Financial features (none), Health apps ("My app doesn't provide any health features"), News apps (not a news app). Permission declarations only arise for sensitive permissions; this app declares none that require a form, but should block unused legacy storage permissions.

### Cited Findings
- Ads: "You must declare whether your app contains ads," including third-party SDK ads and house ads; misrepresentation can lead to suspension; Google may apply the "Contains ads" label. — [App content overview](https://support.google.com/googleplay/android-developer/answer/9859455)
- App access: if any part is restricted by login/membership/location, provide all required access details (up to five instruction sets). — [App content overview](https://support.google.com/googleplay/android-developer/answer/9859455)
- Permissions: evaluated at release after uploading the AAB; high-risk permissions (SMS, Call Log) may require the Permissions Declaration Form. — [App content overview](https://support.google.com/googleplay/android-developer/answer/9859455)
- Health apps declaration: "All developers that have an app published on Google Play must complete the Health apps declaration," including testing tracks; required for all apps after August 31, 2024; non-health apps select "My app doesn't provide any health features." Categories include "Nutrition and Weight Management" (dietary intake, meal planning). — [Play Console Help: Health apps declaration](https://support.google.com/googleplay/android-developer/answer/14738291)
- Financial features declaration: all apps on testing/production tracks must complete it, certifying none if none; deadline was August 31, 2023. — [Play Console Help: Financial features](https://support.google.com/googleplay/android-developer/answer/13849271) (via search summary)
- Government apps declaration: effective January 31, 2023, for apps by/for any government body. — [goodbarber guide](https://www.goodbarber.com/help/publish-your-android-app-yourself-solo-r62/complete-google-play-policy-declarations-for-your-android-app-a424/) (secondary)
- News and Magazine apps: from August 27, 2025, all news/magazine apps must complete a declaration. — [Play Console Help 10523915 (search summary)](https://support.google.com/googleplay/android-developer/answer/10523915)
- Advertising ID: apps targeting Android 13+ that use the advertising ID must declare `<uses-permission android:name="com.google.android.gms.permission.AD_ID"/>`; SDKs such as Google Mobile Ads merge it automatically. — [Play Console Help: Advertising ID](https://support.google.com/googleplay/android-developer/answer/6048248)
- Expo: "The only way to remove permissions that are added by package-level AndroidManifest.xml files is to block them" with `android.blockedPermissions` using the full permission name; most permissions are added by libraries. — [Expo docs: Permissions](https://docs.expo.dev/guides/permissions/)
- Expo community: AD_ID in Expo apps has historically come from Firebase/analytics dependencies (e.g. expo-firebase-analytics), not from Expo core; blocking via `blockedPermissions` removed it. — [Expo forums](https://forums.expo.dev/t/can-ad-id-permission-be-blocked-in-expo47-eas/68967)

### Inferences
- Answers for Barista Rehberi: Ads → No. App access → "All functionality is available without special access." Advertising ID → "No" (repo check: no AD_ID in any installed library manifest; Expo core does not add it). Government → No. Financial features → "My app doesn't provide any financial features." Health → "My app doesn't provide any health features" (a coffee recipe guide is not nutrition/diet tracking). News → No. COVID-19 contact tracing/status (older declaration) → No if still shown.
- Photo/video permissions: the Play Photo and Video Permissions policy concerns `READ_MEDIA_IMAGES`/`READ_MEDIA_VIDEO`; the app declares neither. The Expo template's `READ_EXTERNAL_STORAGE`/`WRITE_EXTERNAL_STORAGE` are unused; adding them to `android.blockedPermissions` (plus `SYSTEM_ALERT_WINDOW`, `RECORD_AUDIO` defensively) keeps the release manifest minimal and avoids reviewer questions. Verify the final merged manifest of the release AAB (e.g. `aapt dump permissions` / Play Console "App bundle explorer").
- If expo-audio's config plugin is ever added to `plugins`, it adds `RECORD_AUDIO` unless `recordAudioAndroid: false`; a microphone permission would need justification and could imply audio data handling.

### Gaps
- Primary text of the Photo and Video Permissions policy and the Advertising ID declaration form screen were not fetched; the claim that the form asks "Does your app use advertising ID?" comes from general knowledge, not a fetched source.
- Financial, Government and News declarations were sourced from search summaries/secondary guides, not full page fetches.
- Adjacent requirements not covered here (other researchers' scope): new personal developer accounts' closed-testing requirement (testers/days), developer identity verification, target API level deadlines.

## 8. What changes when Google Sign-In / Firebase accounts (Aşama 5) are added

### Takeaway
Adding accounts turns the app into a "collects data" app and triggers the account-deletion policy: Data safety must be updated (email, name, user IDs, plus whatever is synced and Crashlytics data), an in-app deletion path and a public web deletion page are mandatory, the privacy policy must be rewritten, and App access must give reviewers a way in if any feature is login-gated. All of this is reviewed with the update.

### Cited Findings
- Account deletion applies "If your app allows users to create an account from within your app", even if some features work without an account. Mobile apps must "provide users with an in-app path to delete their app accounts and associated data" (prominent, e.g. account settings), and "provide a web link resource where users can request app account deletion and associated data deletion" that references the app/developer name as on Play. — [Play Console Help: Account deletion requirements](https://support.google.com/googleplay/android-developer/answer/13327111)
- Deleting an account means deleting associated user data; deactivating/freezing "does not qualify"; retention for security/fraud/regulatory reasons must be disclosed (e.g. in privacy policy). The web URL goes into the designated Play Console field. — [Play Policy: User Data](https://support.google.com/googleplay/android-developer/answer/10144311)
- Timeline (superseded transitional dates): announced April 2023; Data deletion questions due December 7, 2023, extension to May 31, 2024; after May 31, 2024 non-compliant apps may face enforcement including removal. Submissions with unresolved Data deletion answers are rejected. — [Account deletion requirements](https://support.google.com/googleplay/android-developer/answer/13327111)
- Data collected by SDKs (e.g. Firebase) counts as the app's collection; crash logs are a declared data type. — [Data safety help](https://support.google.com/googleplay/android-developer/answer/10787469)
- If part of the app is restricted by login, provide access details/instructions for review. — [App content overview](https://support.google.com/googleplay/android-developer/answer/9859455)

### Inferences
- Data safety v2 likely entries: Personal info → Name, Email address; Personal info → User IDs (Firebase UID); App activity → "Other user-generated content"/"App interactions" for synced inventory, shopping list and completion history; App info and performance → Crash logs, Diagnostics (Crashlytics); possibly Device or other IDs (Crashlytics installation IDs). Purpose: App functionality / Account management / Analytics (for crash data). Shared: No (Google/Firebase as processor is generally treated as a service provider, not "sharing"). Encrypted in transit: Yes (Firebase uses TLS). Users can request deletion: Yes, with the web URL.
- Keep guest mode: if all features remain usable without sign-in, App access can still say no special access needed, but providing a test Google account note is safer.
- Firebase Analytics (if ever added) can merge AD_ID; then the Advertising ID declaration must change or AD_ID must be blocked.
- Privacy policy must be updated in the same release (contact, Google Sign-In data, Firestore storage location, retention, deletion steps and URL). Update the store "Data safety" and policy before or with the release, since mismatches cause rejection.

### Gaps
- Exact Firebase/Crashlytics data-type mapping guidance from Firebase's own "Data disclosure" page was not fetched in this pass.
