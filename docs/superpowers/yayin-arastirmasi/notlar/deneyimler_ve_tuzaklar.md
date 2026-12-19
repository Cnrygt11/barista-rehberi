# Real-world experience of first-time solo developers publishing on Google Play (2024–2026)

Context: solo individual developer, personal Play Console account, free, ad-free, offline coffee-recipe content app, Android only, built with Expo. Research date: 2026-11-13.
Labels: **[OFFICIAL]** = Google/Expo documentation; **[ANECDOTE]** = individual developer report; **[VENDOR]** = commercial tester or ASO service with a stake in the claim.

## 1. Realistic end-to-end timeline (account → public production)

### Takeaway
Plan for about 3–5 weeks from a finished release build to a public listing: a few days of identity and device verification, at least 14 days of closed testing (in practice 15–18, because testers join on different days), a production-access review that Google says "usually takes seven days or less", and then the first production review. Most delays come from failed tester continuity or a rejected production-access application, which restarts the 14-day clock.

### Cited Findings
- [OFFICIAL] The closed-test requirement applies to **personal developer accounts created after November 13, 2023**. At least 12 testers must be opted in when you apply, and they must have been opted in **continuously for the preceding 14 days**. A tester who opts out and opts back in does not count. — [Play Console Help 14151465](https://support.google.com/googleplay/android-developer/answer/14151465)
- [OFFICIAL] The production-access review "usually takes seven days or less", sometimes longer. — [Play Console Help 14151465](https://support.google.com/googleplay/android-developer/answer/14151465)
- [OFFICIAL] The requirement was 20 testers and was lowered to 12. Third-party sources date the change to December 2024; the Google page itself only states the current number. — [testerscommunity.com (VENDOR)](https://www.testerscommunity.com/blog/google-play-12-testers-policy); confirmed in [MIT App Inventor community, eAcademy, Jun 19 2025](https://community.appinventor.mit.edu/t/googles-20-testers-requirement-now-only-12-14-testers-jun-2025/100767?page=4)
- [OFFICIAL, via secondary write-up] A personal account verifies one person with a government ID that must exactly match the linked Google payments profile. Apps cannot be submitted for review until the account is verified. New personal accounts must also prove access to an Android device through the Play Console mobile app. — [Going Stellar, 2026 (cites Google pages)](https://goingstellar.ro/research/google-play-developer-account-2026-personal-vs-organization/); [Play Console Help 10841920](https://support.google.com/googleplay/android-developer/answer/10841920?hl=en)
- [VENDOR/ANECDOTE] Google publishes no fixed turnaround for identity verification. Estimates for individuals run from "2–5 business days" to "up to about five days". The D-U-N-S step is the slow part, and it applies only to **organization** accounts (Google says it can take up to 30 days). — [ptkd.com](https://ptkd.com/journal/google-play-identity-verification-time); [TesterBee](https://testerbee.com/blog/google-play-console-registration-fee-and-verification-time); [Going Stellar](https://goingstellar.ro/research/google-play-developer-account-2026-personal-vs-organization/)
- [ANALYSIS, not Google] Going Stellar's own arithmetic gives about **three weeks** from a finished build to a public listing. — [Going Stellar](https://goingstellar.ro/research/google-play-developer-account-2026-personal-vs-organization/)
- [ANECDOTE] Production access was granted "two days later" for one developer and "within 36 hours" for another, both faster than Google's stated "up to a week". — search-result summaries of [dev.to/ingrid_dev](https://dev.to/ingrid_dev/how-to-find-12-testers-for-your-android-app-2o54) and [dev.to/mabualzait](https://dev.to/mabualzait/conquering-google-play-store-approval-a-compliant-android-devs-guide-3j9h) (pages not opened; treat as weak)
- [OFFICIAL] **Android developer verification (2026):** enforcement began on 30 Sep 2026 for installs from participating stores in Brazil, Indonesia, Singapore and Thailand, with global rollout planned for 2027. Google says 99% of Play apps were registered automatically, new package names are registered when the app is created in Play Console, and an identity already verified for Play satisfies the requirement. A Play-only developer does not need a separate step. — [Going Stellar (cites Google)](https://goingstellar.ro/research/google-play-developer-account-2026-personal-vs-organization/); [Wikipedia: Keep Android Open](https://en.wikipedia.org/wiki/Keep_Android_Open)

### Inferences
- A realistic plan: day 0 register and pay $25 → days 1–5 identity and device verification → upload the first AAB to the closed track and recruit testers (a few days) → 14+ days of testing → apply → up to 7 days of review → production release, with the first review hours to a few days → public. That is about 4–5 weeks in total, and 7–8 weeks if one production-access application is rejected.
- Have the store listing, privacy policy URL, Data Safety form, content rating and target audience done **before** the 14 days end. They are prerequisites anyway, and doing them early avoids idle days.

### Gaps
- No official or well-documented figure for how long the first **production** review takes after access is granted. The anecdotes do not separate it from the access review.
- No reliable statistic for the share of first applications that are rejected.

## 2. Recruiting and keeping 12 closed-test testers; why production access is rejected

### Takeaway
Google officially names only two reasons for asking for more testing: fewer than 12 continuously opted-in testers, and "insufficient tester engagement". It publishes no engagement threshold. Real usage (installs plus sessions), real feedback and a release that changed in response, plus specific answers on the application form, are what developers report as decisive. Paid tester services are widely used and sometimes work, but they carry an unquantified account-termination risk. Tester counts made up of fake or duplicate accounts are clearly risky.

### Cited Findings
- [OFFICIAL] More testing may be required if there are fewer than 12 opted-in testers or **insufficient tester engagement**. — [Play Console Help 14151465](https://support.google.com/googleplay/android-developer/answer/14151465)
- [OFFICIAL] The application form has three parts:
  - **About the closed test:** how hard testers were to recruit, whether they used all features, whether usage matched expected production behaviour, and a summary of the feedback and how it was collected.
  - **About the app:** target audience, value proposition, and an estimated first-year install range.
  - **Production readiness:** what changed as a result of the test, and how you decided the app was ready.

  — [Play Console Help 14151465](https://support.google.com/googleplay/android-developer/answer/14151465)
- [OFFICIAL] Google recommends recruiting through personal and professional networks and communities, giving testers clear instructions and a feedback channel, and choosing a diverse group that matches the target audience. The help page does not mention paid services. — [Play Console Help 14151465](https://support.google.com/googleplay/android-developer/answer/14151465)
- [ANECDOTE] A rejection quoted on the Samsung developer forum said testers "were not engaged with your app during your closed test" and advised testing "for an additional 14 days with real testers" before reapplying. — search snippet of [Samsung Developer Forum](https://forum.developer.samsung.com/t/applying-for-production/40753) (page returned 404 when fetched, so the quote could not be verified in context)
- [VENDOR] Reported rejection causes, none confirmed by Google:
  - tester count dipped below 12 on some day;
  - testers joined late, so the 14 days were not continuous;
  - installs with no sessions ("checkbox exercise");
  - generic or empty form answers;
  - the same version left untouched for the whole test;
  - unrelated policy problems.

  — [dev.to/verifiedtesters (paid tester service)](https://dev.to/verifiedtesters/after-the-14-days-what-happens-in-google-plays-production-access-review-12o2); [testerscommunity.com](https://www.testerscommunity.com/blog/google-play-production-access-rejected)
- [VENDOR] One blog says it has seen apps with more than 80 testers rejected. Head-count alone is not sufficient. — [dev.to/vmzavas](https://dev.to/vmzavas/google-play-production-access-rejected-why-fixes-3l5h) (search summary)
- [ANECDOTE] Recruiting problems and strategies from the MIT App Inventor forum:
  - A parent developer: "We don't know 20 people with Android" (Sep 2024).
  - Developers created a Google Group ("closedapptesters") for testing each other's apps (Oct 2024).
  - Developers offered to test others' apps in return by private message (Jun 2025).
  - One developer paid about $20 for a "community-testers" service in Nov 2024 and reached production.
  - Another said 10 apps were approved via 20tester.app, each "approved in once".

  — [MIT App Inventor community thread](https://community.appinventor.mit.edu/t/googles-20-testers-requirement-now-only-12-14-testers-jun-2025/100767?page=4)
- [ANECDOTE] A BlackHatWorld thread (about 2024) reports an account terminated for "high-risk behavior" after using a paid device-testing service. The cause is not established. — [BlackHatWorld](https://www.blackhatworld.com/seo/google-play-terminated-account-after-using-app-testing-service.1678849/)
- [VENDOR] Guides warn that 12 accounts belonging to one person are not real testers and that circumventing the requirement can put the account at risk. Note that they sell their own "real tester" services. — [toimi.pro](https://toimi.pro/blog/google-play-12-testers-closed-testing/); [testerscommunity.com](https://www.testerscommunity.com/blog/google-play-closed-testing-guide-2026)
- [VENDOR] Tester-exchange groups are the zero-budget option, but they create a reciprocal obligation and require monitoring that people stay opted in. Testers Community runs a credit system in which developers test each other's apps. — [dev.to/kubeai](https://dev.to/kubeai/what-actually-fails-google-plays-12-testers-14-day-closed-test-1g3l); [Trustpilot reviews of testerscommunity](https://de.trustpilot.com/review/testerscommunity.com)
- Note: the searches did not surface any r/AndroidClosedTesting or r/androiddev threads directly. Reddit content is not represented first-hand here.

### Inferences
- For this app, the safest route: 15–20 real people (friends, family, coffee-interested acquaintances, possibly a local café community) rather than exactly 12, so that one dropout does not break continuity.
- Collect feedback through one channel (a form or a message group) and ship at least one or two updated builds during the test (versionCode bumps). This gives concrete material for the "what changed" answers.
- A content app has fewer features to exercise, so tester instructions should ask for specific actions: open a recipe, use Step Mode, mark "Yaptım!" (done), use the Mutfağım (My Kitchen) / shopping list.
- Paid services are not explicitly banned in any Google text found, but there is no official assurance either, and anecdotes of terminations exist. Treat them as a last resort.

### Gaps
- No official definition of "engagement" (sessions per day, minimum days active).
- No official statement on whether paid tester services violate policy.
- It is unclear whether a rejection always restarts the full 14 days or whether testing simply continues. Vendors disagree; Google says only that you "may need to keep" testing.

## 3. Rejection and suspension stories for simple utility/content apps

### Takeaway
For a simple content app, the realistic policy risks are Minimum Functionality/Spam ("could this be a bookmark?"), metadata problems (keyword stuffing, misleading screenshots), intellectual property (trademarked brand or chain names and logos, copied photos), and privacy policy or Data Safety mismatches. Crashes or broken screens during review also cause rejections. No recipe-app-specific rejection story was found.

### Cited Findings
- [OFFICIAL] Google sees many submissions that are only webviews of existing websites and removes them as webview spam when their main purpose is driving traffic. It advises building features "users can do or do better with the app than in a web experience". (2020 post, older than the requested window but still referenced.) — [Android Developers Blog, Oct 2020](https://android-developers.googleblog.com/2020/10/developer-tips-and-guides-common-policy.html)
- [OFFICIAL] Common problem areas at review:
  - app content, features or monetization that do not meet policy;
  - inaccurate targeting or content rating;
  - crashes, broken functionality or missing screens;
  - missing or non-working test login credentials.

  Google also says review is not a troubleshooting step. — [Play Console Help 14151465](https://support.google.com/googleplay/android-developer/answer/14151465)
- [VENDOR] Third-party guides summarize Minimum Functionality as "could the app be replaced by a bookmark?". Typical fixes are offline handling, native navigation and app-only features. — [median.co](https://median.co/blog/will-google-play-approve-my-webview-app); [saastostore.com](https://saastostore.com/guides/avoid-google-play-rejection)
- [VENDOR] A 2026 report says Google Play tightened policy on "low-value" and auto-generated apps. — [appsops.store](https://appsops.store/news/google-play-ai-content-policy-low-value-apps-2026) (not verified against the Policy Center)

### Inferences
- This app (offline, with animated Step Mode, timers, XP and levels, Mutfağım and a shopping list) is well clear of the "bookmark" test. The description and screenshots should show these native features rather than just recipe text.
- Avoid chain and brand names (for example a specific café chain's drink names or logos) in the title, icon and screenshots. Generic drink names (latte, flat white) are fine.
- Even a data-free app needs a privacy policy URL and an accurate Data Safety form ("no data collected").

### Gaps
- No first-hand 2024–2026 rejection story for a recipe or content app with a documented fix was found. The current Policy Center text for Metadata, Impersonation and IP was not fetched.

## 4. Expo/React Native first-release pitfalls

### Takeaway
The irreversible mistakes are the **package name**, which cannot be changed after the app is created, and the **upload key**, which is less critical with Play App Signing and EAS-managed credentials but should still be backed up. The common annoyances are versionCode collisions, the first-upload and service-account setup for `eas submit`, and the target API level (currently API 36 for new apps). Differences between Expo Go and a release build should be checked on a real release or preview build before the closed test.

### Cited Findings
- [ANECDOTE/forum] Once an app is submitted, the package name cannot be changed. — [Expo forums: changing the package name](https://forums.expo.dev/t/changing-the-package-name-in-android-app-signing/47790)
- [ANECDOTE/forum] Losing the keystore means you cannot release new versions under the same package. Reported upload failures came from a wrong keystore alias and from an AAB SHA1 that did not match the key registered on Play. These are older (2019–2020) threads. — [Expo forum 31064](https://forums.expo.dev/t/expo-app-signed-error-i-cant-push-new-version/31064); [Expo forum 36193](https://forums.expo.io/t/build-issues-aab-sha1-does-not-match-keystore-after-build/36193); [Expo forum 5288](https://forums.expo.io/t/jar-sig-no-signatures-with-existing-key/5288)
- [ANECDOTE] Uploading an AAB with the same versionCode as an earlier build is rejected. versionCode must be an integer (`2`, not `"2"`) in app.json. — [dev.to/amanbhoria](https://dev.to/amanbhoria/android-error-uploading-aab-file-to-play-store-5cn5); [Expo forum 1223 (old)](https://forums.expo.dev/t/how-do-i-deal-with-version-codes-for-apks-in-android/1223)
- [ANECDOTE] One EAS Submit bug sent the iOS bundle identifier instead of the Android package, causing "Package not found". — [eas-cli issue 3563](https://github.blesdmm.dns-dynamic.net/expo/eas-cli/issues/3563)
- [OFFICIAL, conflicting] Some Expo pages still say the first Android upload must be manual because of a Google Play API limitation. The Android manual-submission guide (modified Jul 2026) says `eas submit` can create the first release directly, by default on the internal track. To upload without rolling out, set `releaseStatus: "draft"` in eas.json. — [Expo: submit to app stores](https://docs.expo.dev/deploy/submit-to-app-stores/); [Expo: EAS Submit intro](https://docs.expo.dev/submit/introduction/); [Expo: Android manual](https://docs.expo.dev/submit/android-manual/); [Expo: EAS Submit Android](https://docs.expo.dev/submit/android/)
- [OFFICIAL] **Target API:** since 31 Aug 2026, new apps and updates must target **Android 16 (API 36)**. Existing apps below API 35 stop being shown to new users on newer devices. Extensions ran to 1 Nov 2026. No date for API 37 has been published. — [Play Console Help 11926878](https://support.google.com/googleplay/android-developer/answer/11926878); [developer.android.com target-sdk](https://developer.android.com/google/play/requirements/target-sdk)
- [ANECDOTE] Google Play's "Cannot launch" error with React Native/Expo is a known class of problem, covered in a third-party fix guide. — [kitemetric.com](https://kitemetric.com/blogs/fix-google-play-s-cannot-launch-error-react-native-expo-solution)

### Inferences
- Pick the package name (for example `com.<owner>.baristarehberi`) once and never change it. Let EAS manage the upload keystore, and also download a backup (`eas credentials`). With Play App Signing, a lost upload key can be reset through Google support, but that takes time.
- Use EAS remote app versioning or `autoIncrement` so versionCode never collides. Each closed-test update needs a new versionCode.
- Expo Go is not a release build. Before inviting testers, install the production AAB, or a preview APK built with the same configuration, on the phone and check fonts, images (expo-image/WebP), animations (Reanimated release mode), the splash screen and kv-store persistence.
- Confirm that the SDK 58 build targets API 36. A current Expo SDK should already do this, but check the generated `targetSdkVersion`.

### Gaps
- No 2025–2026 first-hand Expo write-up with a full timeline was found. Expo forum and Reddit threads from 2025–2026 were not surfaced by the search.

## 5. After launch: ASO, reviews, vitals without a crash SDK, update cadence, staged rollouts

### Takeaway
Discovery for a niche app is mostly store search. The title, short description and the first screenshots matter most, and early installs and reviews (first 1–2 weeks) affect ranking. Without Crashlytics, Play Console's Android vitals (Crashes & ANRs) is the built-in crash source. Use staged rollouts for updates and halt one if the crash rate spikes.

### Cited Findings
- [ANECDOTE/indie blog] More than 50% of users find apps through store search, so title, keyword and description work should start early. — [awesomeaso.com](https://www.awesomeaso.com/blog/08-first-app-launch-aso-checklist)
- [ANECDOTE] A developer who launched 12 apps says generic screenshots led to zero downloads, and that reviews and retention matter more than downloads. — [awesomeaso.com resources/blog](https://www.awesomeaso.com/resources)
- [VENDOR] Early velocity (downloads and reviews in the first 7–14 days) matters, and a high-ranking listing loses its position without installs. Organic growth from well-chosen keywords appears around months 2–3. — [startkitz.com 2026](https://startkitz.com/blog/app-store-optimization-aso-guide-2026); [appdrift.co](https://appdrift.co/blog/aso-for-indie-developers)
- [OFFICIAL] Android vitals: crash and ANR data is under Quality > Android vitals > Crashes and ANRs, with ANRs clustered by likely root cause. You can upload native debug symbols, and ReTrace is used for Java. — [Play Console Help 7383463](https://support.google.com/googleplay/android-developer/answer/7383463)
- [VENDOR] Halt a staged rollout on a sudden crash-rate spike, comparing against the previous version. Poor vitals can reduce Play distribution. One third-party source puts the ANR bad-behaviour threshold at 0.47% (verify in Play Console). — [aso.dev rollout](https://aso.dev/google-play/rollout/); [yasserstudio gpc glossary](https://yasserstudio.github.io/gpc/glossary/anr); [dev.to/yasserstudio](https://dev.to/yasserstudio/i-shipped-a-release-to-10-of-users-crash-rate-started-climbing-i-found-out-20-minutes-later-when-4mi6)

### Inferences
- Vitals only shows native crash stacks. JS errors inside React Native that do not crash the process are invisible. With Hermes, JS crashes show up as native aborts with limited symbolication. For a first release with no crash SDK, rely on vitals plus user reviews, and reply to reviews in the Play Console.
- Staged rollouts apply to updates. A first production release can also be rolled out to a percentage.
- A bilingual (TR/EN) listing: localize the title, short description and screenshots per language. A coffee niche app benefits from words such as "coffee recipes", "barista", "espresso", "latte", "kahve tarifleri".

### Gaps
- No authoritative source for update cadence for indie apps, and no official statement on how review replies affect ranking. Official Store Listing Experiments documentation was not fetched.

## 6. AI-generated images (e.g. Gemini) in the app and store listing

### Takeaway
Google Play's AI-Generated Content policy targets apps that **generate** content with AI (chatbots, text-to-image). Apps that merely contain AI-made images are not in scope. No Play rule found requires disclosing AI-made illustrations or photos. The applicable rule is general accuracy: screenshots and graphics must not misrepresent the app. Gemini images carry an invisible SynthID watermark and metadata even when the visible mark is removed.

### Cited Findings
- [OFFICIAL] The AI-Generated Content policy covers apps in which AI generation is a central feature: text-to-text chatbots, and text-, voice- and image-to-image generators. Apps that only host AI-generated content and cannot create content with AI are not covered. — [Play Console Help 14094294](https://support.google.com/googleplay/android-developer/answer/14094294)
- [VENDOR] An AI-generated screenshot that shows UI the app does not have can be rejected under Deceptive Behavior. — [screenshot-generator blog (2026)](https://screenshot-generator-kyq.pages.dev/blog/are-ai-generated-app-store-screenshots-allowed-2026)
- [NEWS] Gemini's visible watermark became optional (Settings > Media Watermark), reported 14 Aug 2026. The invisible **SynthID** watermark and metadata always remain. Sources conflict on whether the toggle is limited to AI Ultra subscribers. — [PCWorld](https://pcworld.com/article/3213409/google-now-lets-you-nix-visible-gemini-image-watermarks.html); [Digital Citizen](https://www.digitalcitizen.life/google-gemini-now-lets-you-remove-visible-watermarks-from-ai-generated-media/); contrast [Pebblous](https://blog.pebblous.ai/blog/google-visible-watermark-toggle-credentio/en/)
- [NEWS, Nov 2025] Free and AI Pro images kept a visible sparkle mark, with removal only for Ultra. Gemini can check SynthID in uploaded images, and Nano Banana Pro images carry C2PA metadata. — [TechRadar](https://techradar.com/ai-platforms-assistants/gemini/you-can-now-ask-the-gemini-app-if-an-image-was-made-by-ai-thanks-to-googles-synthid-tool); [Google Blog](https://blog.google/technology/ai/ai-image-verification-gemini-app/)
- [SECONDARY] Free-tier Gemini outputs are "generally" usable commercially. This comes from a blog summarizing a forum thread, not Google's terms. — [Workalizer](https://workalizer.com/insights/gemini/navigating-geminis-commercial-use-synthid-watermarks-essential-insights-and-gemini-alerts-for-workspace-users)

### Inferences
- Thumbnails of coffees generated with Gemini do not make this an "AI app" under Play policy. Disclosure is not required by any rule found, but a short line in an About or Credits section ("Illustrative photos are AI-generated") is low cost and guards against "misleading" complaints if photos look like real café products.
- A visible sparkle mark in a corner of the thumbnails is a design issue, not a policy issue. Cropping it may be restricted by Google's terms. Check the current Gemini terms.
- WebP conversion probably strips C2PA/EXIF metadata, but SynthID is embedded in the pixels. This is an inference from how SynthID is described.
- Store screenshots should be real captures of the app, not AI renders.

### Gaps
- The current Gemini/Google Generative AI terms on commercial use and watermark removal were not fetched. No Play policy text was found that explicitly addresses AI images in store listing graphics.
