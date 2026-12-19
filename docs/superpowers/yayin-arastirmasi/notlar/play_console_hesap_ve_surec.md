# Google Play Console: account setup and release process for a first-time individual developer (as of Nov 2026)

Context: a free app with no ads, no IAP and no user accounts. It works offline and collects no data. The developer is an individual based in Turkey.

## 1. Creating a personal developer account: fee, identity, device verification, Android developer verification

### Takeaway
A personal account costs a one-time US$25. You must be at least 18. Identity is checked against the Google Payments profile, with a government ID requested if that profile isn't verified. A personal account also needs verified contact email and phone, and a check that you own a real Android 10+ device, done in the Play Console mobile app. A D-U-N-S number is required only for organizations. The 2025–2026 "Android developer verification" program is handled automatically for Play developers who finished Play Console verification: their eligible Play apps are registered for them.

### Cited Findings
- **Fee and age:** One-time US$25 registration fee. Accepted cards are Mastercard, Visa, American Express, Discover (US only) and Visa Electron (outside the US only). "Google Play does not accept prepaid cards." Applicants must be at least 18. — [Play Console Help: Get started with Play Console (6112435)](https://support.google.com/googleplay/android-developer/answer/6112435)
- **Signup steps:** Sign in with a Google Account, accept the Developer Distribution Agreement, pay the fee, choose the account type (Personal or Organization), verify identity, then for personal accounts meet the testing and device-verification requirements. "You may be asked for a valid government ID and a credit card, both under your legal name." If either is judged invalid, "your registration fee will not be refunded." — [6112435](https://support.google.com/googleplay/android-developer/answer/6112435)
- **Required identity details:** Developer name (can differ from legal name), legal name and legal address, contact email and phone (seen only by Google), and developer email (shown on Play). Legal name and address come from the Google Payments profile linked at signup. Emails and phone are each verified with a one-time code and must stay working. "Verification can take up to 5 days" (payment method verification). — [Play Console Help (13628312)](https://support.google.com/googleplay/android-developer/answer/13628312)
- **Government ID and document matching:** If the Google Payments profile is not verified, a personal account must provide an "Official government identity document." "All submitted documents must exactly match the information in your payment profile."
  - The contact phone is required and is verified with a 6-digit code by SMS or voice call.
  - A developer phone shown on Play is required for organizations, and for Korean personal accounts.
  - A website is optional for personal developers.
  - "You must verify your developer account before you can submit apps for consideration on Google Play."

  — [Play Console Help (10841920)](https://support.google.com/googleplay/android-developer/answer/10841920)
- **Accepted ID types:** Third-party summaries of Google's pages list passport, state ID, driving licence or permanent resident card. The ID must be valid (not expired), in colour, clear and not a photocopy. — Search summary of [Google help 14177239](https://support.google.com/googleplay/android-developer/answer/14177239?hl=en); not fetched directly.
- **D-U-N-S:** Required only for organization accounts. Without one, organizations "will not be able to create a developer account." — [13628312](https://support.google.com/googleplay/android-developer/answer/13628312). A third-party source says getting a D-U-N-S number can take up to 30 days. — [Choicely](https://www.choicely.com/blog/google-play-12-tester-rule)
- **Device verification, new personal accounts only:** The requirement started in "early 2024." The steps are:
  1. Open the device-verification task on the Play Console Home page.
  2. Scan the QR code to install the Play Console mobile app.
  3. Sign in as the account owner and tap Verify.

  The device must be "any non-rooted physical Android mobile device that runs at least the Android 10 operating system." It "should take less than a minute." The device does not have to match the signup phone number, and you may be asked to verify again later. — [Play Console Help (14316361)](https://support.google.com/googleplay/android-developer/answer/14316361)
- **Android developer verification timeline (new program):**
  - Announced Aug 2025.
  - Early access Nov 2025.
  - Registration open to all developers Mar 2026.
  - Verifier shown in Google System services settings Apr 2026.
  - Limited-distribution (student/hobbyist) early access Jun 2026.

  — [developer.android.com/developer-verification](https://developer.android.com/developer-verification) (via search summary)
- **Enforcement:** From Sep 30, 2026, only apps registered by verified developers can be installed or updated on certified devices in Brazil, Indonesia, Singapore and Thailand. The rollout goes global in 2027. — [Help Net Security, Jun 19 2026](https://www.helpnetsecurity.com/2026/06/19/android-developer-verification-rollout-markets/); [Android Developers Blog, Mar 2026](https://android-developers.googleblog.com/2026/03/android-developer-verification-rolling-out-to-all-developers.html)
- **Effect on Play developers:** "If you've completed Play Console's developer verification requirements, your identity is already verified and we'll automatically register eligible Play apps for you." In rare cases a "manual app claim process" is needed. Limited-distribution accounts ("no government ID required", up to 20 devices) are for students and hobbyists and launched globally in Aug 2026. — [Android Developers Blog, Mar 2026](https://android-developers.googleblog.com/2026/03/android-developer-verification-rolling-out-to-all-developers.html)
- **Which console to use:** Play Console covers distribution on Play, and outside Play too. The separate Android Developer Console is only for developers who distribute exclusively outside Play. One summary says "Google Play automatically registers 99% of apps." — [developer.android.com/developer-verification/guides](https://developer.android.com/developer-verification/guides) (via search summary)
- **Verification deadline wording:** "Developers can complete verification in Play Console 60 days before their individual deadline." — [10841920](https://support.google.com/googleplay/android-developer/answer/10841920)

### Inferences
- For a Turkey-based individual who distributes only on Play, the new Android developer verification adds no separate step beyond standard Play Console verification. Turkey is not in the 2026 enforcement group.
- Plan for up to about 5 days of identity and payment verification before you can upload a production app. Have a non-rooted Android 10+ phone ready for device verification.
- A $25 "verification-only" Play Console option mentioned by some third-party guides is unconfirmed in Google's pages.

### Gaps
- Typical real-world duration of government-ID checks for Turkish IDs: no reliable source found.
- Whether a Turkish national ID card (T.C. kimlik kartı) is accepted: not confirmed, though national ID cards are generally accepted.
- Changing account type later (personal to organization): third-party sources conflict, and Google's documentation was not confirmed.

## 2. Closed testing requirement for new personal accounts

### Takeaway
In 2026 the rule is 12 testers, opted in continuously for at least 14 days, before you can apply for production access. It applies to personal accounts created after Nov 13, 2023. It superseded the original 20-tester rule, which was relaxed around mid-December 2024. Google says production access review "usually takes seven days or less."

### Cited Findings
- **Current rule:** Personal accounts created after November 13, 2023 must run a closed test with a "minimum of 12 testers who have been opted in continuously for at least 14 days" before applying for production access. — [Play Console Help: App testing requirements for new personal developer accounts (14151465)](https://support.google.com/googleplay/android-developer/answer/14151465)
- **Superseded rule:** The original wording was "a minimum of 20 testers who have been opted-in for at least the last 14 days continuously." Google "quietly relaxed" it to 12 by editing the support page, as reported on Dec 19, 2024. The exact edit date is not given. — [Android Authority, Dec 19 2024](https://www.androidauthority.com/google-play-app-testing-requirement-3510580/)
- **What counts as "opted in":** Testers who opt in, test for fewer than 14 days and then opt out don't count. If a tester leaves and rejoins, "the 14 days must be consecutive to count toward the minimum requirement." — [14151465](https://support.google.com/googleplay/android-developer/answer/14151465)
- **Production access questionnaire, part 1 – About your closed test:** How easy it was to recruit testers; how engaged they were (whether they used all features, and whether usage matched expected production behaviour); and a summary of tester feedback and how it was collected. — [14151465](https://support.google.com/googleplay/android-developer/answer/14151465)
- **Production access questionnaire, part 2 – About your app:** Target audience, value proposition, and estimated first-year install range. — [14151465](https://support.google.com/googleplay/android-developer/answer/14151465)
- **Production access questionnaire, part 3 – Production readiness:** Changes made since the closed test, and "how you determined that your app or game was ready for production." — [14151465](https://support.google.com/googleplay/android-developer/answer/14151465)
- **Review time and possible denial:** "Review usually takes seven days or less, but can occasionally take longer." Google may ask you to keep testing, for example if too few testers stayed opted in or engagement was weak. — [14151465](https://support.google.com/googleplay/android-developer/answer/14151465)
- **Activity may matter:** Community sources claim Google can see tester activity, and that requests have been denied when testers were enrolled for 14 days but stopped using the app early. This is unofficial. — [DEV Community](https://dev.to/testerscommunity/google-play-rejected-my-app-after-14-days-of-testing-here-is-what-i-did-wrong-3c21); [RevenueCat blog](https://www-docs.revenuecat.com/blog/engineering/google-play-14-day)
- **Third-party estimates of production-access review:** "3 to 7 business days" (some faster, some up to two weeks); "1 to 3 business days"; "about 48 hours" for the access decision followed by up to 7 days of release review. — Aggregated from [extendsclass 2026](https://extendsclass.com/blog/google-plays-closed-testing-requirement-what-developers-need-to-know-in-2026), [ptkd.com](https://ptkd.com/journal/google-play-production-review-time-2026), [ontest.app](https://ontest.app/blog/google-play-closed-testing-review-time-2026). These are secondary sources and inconsistent with each other.
- **End-to-end estimate:** About 3 weeks for a first launch on a new personal account: up to 5 days of verification, plus 14 days of testing, plus 1–7 days of review. — [Choicely](https://www.choicely.com/blog/google-play-12-tester-rule); [DEV Community](https://dev.to/theionproject/the-12-tester-rule-that-quietly-adds-two-weeks-to-your-first-google-play-launch-4bp3)
- **Exemptions:** Organization accounts, and personal accounts created before Nov 13, 2023, are exempt. — [14151465](https://support.google.com/googleplay/android-developer/answer/14151465); [Play Console Help 9859152](https://support.google.com/googleplay/android-developer/answer/9859152)
- **Recruiting testers:**
  - Testers join through email lists, Google Groups (no size limit; testers must join the group before opting in) or Managed Google Play organizations.
  - The opt-in link appears only after the closed test is published, and can take "several hours" to become available.

  — [Play Console Help: Set up testing (3131213)](https://support.google.com/googleplay/android-developer/answer/3131213)

### Inferences
- Recruit 15–20 testers to keep a buffer, because dropping below 12 risks the clock. Sources disagree on whether it fully resets.
- Collect written feedback during the test so the questionnaire can be answered concretely.
- A Google Group is the simplest way to manage the tester list.
- Realistic timeline from account creation to production: about 3–4 weeks.

### Gaps
- Exact date Google edited the rule from 20 to 12. The only evidence is Android Authority's report of Dec 19, 2024.
- Whether Google officially requires a minimum level of tester activity, beyond opt-in: there is no official statement, only anecdotes.

## 3. Testing tracks: internal, closed, open, production

### Takeaway
- **Internal testing:** Up to 100 testers. Builds arrive within minutes and may skip full review.
- **Closed testing:** Invite-only through email lists or Google Groups. This is the track that satisfies the 12/14 rule.
- **Open testing:** Public. It is gated, along with production and pre-registration, behind the new-account testing requirement.
- **Production:** The public release.

### Cited Findings
- **Internal testing:** "An internal test can have up to 100 testers per app," added by email. "Internal tests might not be subject to standard Play policy or security reviews." A new build "becomes available to testers within minutes." On a first upload, a temporary name and listing may show for up to 48 hours. — [3131213](https://support.google.com/googleplay/android-developer/answer/3131213)
- **Closed testing:** Email lists are capped at 200 per developer account and 50 per track, with up to 2,000 testers per list. Google Groups have no limit. After the first publish, the test link can take several hours to appear. — [3131213](https://support.google.com/googleplay/android-developer/answer/3131213)
- **Open testing:** Unlimited testers by default, or a cap of at least 1,000. Anyone can join from Play or through a link. Make sure the app and store listing are ready for public visibility first. — [3131213](https://support.google.com/googleplay/android-developer/answer/3131213)
- **New personal accounts:** These "must meet specific testing requirements before they can make their app available on Google Play or use pre-registration." — [3131213](https://support.google.com/googleplay/android-developer/answer/3131213)
- **Shared store listing:** The store listing "is shared across tracks, including testing tracks." — [9859152](https://support.google.com/googleplay/android-developer/answer/9859152)
- **Release statuses:** Draft, Active, Archived. — [9859152](https://support.google.com/googleplay/android-developer/answer/9859152)
- **App status values:** Draft, Internal testing, Closed testing, Open testing, Pre-registration, Production, Unpublished, Removed/Suspended. — [Play Console Help: Publishing overview (9859751)](https://support.google.com/googleplay/android-developer/answer/9859751)

### Inferences
- A typical path for this app:
  1. Internal test (own devices, fast iteration).
  2. Closed test with at least 12 testers for 14 days.
  3. Apply for production access.
  4. Production release.

  Open testing is optional. Promoting the same build from closed testing to production is possible in Play Console.
- Whether closed and open tracks go through full policy review is not stated on the testing page. Community experience is that they do get reviewed.

### Gaps
- Official statement of review times specific to closed and open tracks: not found.

## 4. App review: timings, common rejections, appeals

### Takeaway
Google's own figure is "up to seven days or longer in exceptional cases," with more scrutiny for certain (new) accounts. Simple apps are most often rejected for:
- Metadata issues: titles over 30 characters, emojis, or ranking or price claims in the title or icon.
- Limited functionality or spam.
- Impersonation or deceptive behaviour.
- A broken app.
- A missing or incomplete privacy policy or Data safety form.

Appeals are filed from the Policy status page in Play Console. For terminations, the window is 180 days for decisions on or after Jan 28, 2026.

### Cited Findings
- **Review time:** "For certain developer accounts, we'll take more time to thoroughly review your app to help better protect users," which "may result in review times of up to seven days or longer in exceptional cases." — [9859751](https://support.google.com/googleplay/android-developer/answer/9859751)
- **Changes need manual submission:** "Your changes are not automatically sent for review." They appear under "Changes not yet sent for review" in the Publishing overview. — [9859751](https://support.google.com/googleplay/android-developer/answer/9859751)
- **Metadata policy:**
  - "We don't allow apps with misleading, improperly formatted, non-descriptive, irrelevant, excessive, or inappropriate metadata."
  - "Your app title must be 30 characters or less."
  - No emojis, emoticons or repeated special characters in the title, icon or developer name.
  - The title, icon and developer name cannot refer to ranking, awards, price or promotions, or Play programs such as "Editor's choice."
  - No unattributed testimonials.

  — [Play Policy Center: Metadata (9898842)](https://support.google.com/googleplay/android-developer/answer/9898842)
- **Functionality policy:** The current policy name is "Spam, Functionality, and User Experience." It covers static apps without app-specific functionality, apps with "limited functionality and content," and apps that crash, force close or freeze. Impersonation and misleading metadata fall under the Deceptive Behavior policy. — Secondary sources: [newly.app](https://newly.app/guides/minimum-functionality-rejection), [qawerk 2026](https://qawerk.com/blog/google-play-rejection-reasons/), [TechRepublic](https://www.techrepublic.com/article/google-play-store-app-deletion/). Policy page not fetched directly.
- **Privacy policy and Data safety:** Every app, including apps on testing tracks, must complete the Data safety form. Apps that collect no data still must complete it and link a privacy policy, which can state that no data is collected. All apps had to provide a privacy policy by April 2022; earlier, only apps handling personal or sensitive data needed one. Unresolved Data safety form issues lead to rejection. — [Android Developers Blog, Oct 2021](https://android-developers.googleblog.com/2021/10/launching-data-safety-in-play-console.html); [iubenda](https://www.iubenda.com/en/help/38933/-google-play-adds-new-safety-section-to-make-data-collection-more-transparent) (2021–22 sources, not re-checked against the current Help Center)
- **Content rating:** "Unrated apps may be removed from Google Play." Policy declarations must be completed before their deadlines. — [Play Console Help (9859455)](https://support.google.com/googleplay/android-developer/answer/9859455)
- **Appeals process:**
  - **Filing:** Start from the Policy status page in Play Console. You get one appeal per removal, suspension or other enforcement action.
  - **After fixing violations:** Apps can be republished.
  - **Deadline (terminations):** For account terminations decided on or after Jan 28, 2026, you have 180 days from the decision. Older terminations had a one-time grace period until Jul 27, 2026. An appeal filed late in the window gets an automatic 30 extra days to reply with new information.

  — Search summaries of [Enforcement process (9899234)](https://support.google.com/googleplay/android-developer/answer/9899234) and [appeal time limit (16659089)](https://support.google.com/googleplay/android-developer/answer/16659089?hl=en). These were not fetched directly, and the 180-day page may cover terminations only.
- **Resubmitting:** After a rejection, you can fix the issue and send the changes for review again from the Publishing overview without waiting for policy support. — [9859455](https://support.google.com/googleplay/android-developer/answer/9859455)

### Inferences
- **Store listing:** Title of 30 characters or less, no emojis, and no "best/#1/free" claims in the title or icon.
- **Privacy policy:** Host a short privacy policy URL that states no data is collected.
- **Data safety form:** Answer "no data collected/shared."
- **Content rating:** Complete the questionnaire.
- **Ads declaration:** Declare "no ads."
- **Content:** A recipe/guide app with step mode and progress features should be clear of "limited functionality." It must not crash.

### Gaps
- No official median review times for a first submission versus updates. Only Google's "up to 7 days or longer" and anecdotes exist.
- The current wording of the functionality policy page was not fetched directly.

## 5. Staged rollouts, halting, managed publishing

### Takeaway
Staged (percentage) rollouts are for updates only. They are not available for an app's first release. The percentage must be raised manually, and a rollout can be halted and resumed. Managed publishing lets you hold approved changes and publish them when you choose.

### Cited Findings
- **Updates only:** "Staged rollouts can only be used for app updates, not when publishing an app for the first time." — [Play Console Help: Staged rollouts (6346149)](https://support.google.com/googleplay/android-developer/answer/6346149)
- **Percentage:** You pick the percentage, and users are chosen at random. "Your app's staged rollout percentage won't increase automatically." You raise it via Manage rollout > Update rollout. — [6346149](https://support.google.com/googleplay/android-developer/answer/6346149)
- **Halting:** "When you halt a staged rollout, no additional users will receive the app version." Users who already have it keep it. When you resume, "you'll be affecting the same set of users." To fix a bad build, roll out a new release. — [6346149](https://support.google.com/googleplay/android-developer/answer/6346149)
- **Countries:** A staged rollout uses the production countries by default. You can pick specific countries, but "Once a staged rollout has started, you can't remove any countries." — [6346149](https://support.google.com/googleplay/android-developer/answer/6346149)
- **Managed publishing:** Updates are reviewed as usual; "After it's approved, you control exactly when the changes are published." Under standard (default) publishing, updates "are processed and published as soon as possible." — [9859751](https://support.google.com/googleplay/android-developer/answer/9859751); [9859152](https://support.google.com/googleplay/android-developer/answer/9859152)
- **First release:** For a draft app, rolling out the release ("clicking Release") publishes the app. — [9859152](https://support.google.com/googleplay/android-developer/answer/9859152)

### Inferences
- First production release goes to 100% at once.
- Managed publishing is useful to time the public launch after approval, for example to check the store listing first.
- Later updates can use, for example, 20% → 50% → 100%.

### Gaps
- The "Halting a fully rolled-out release" article was not fetched, so its exact conditions are unknown.

## 6. Fees and recurring costs

### Takeaway
The only Google Play cost is the one-time US$25 registration fee. There are no annual fees. A free app with no IAP or ads triggers no Google service fee and needs no payout or merchant setup.

### Cited Findings
- **Registration fee:** One-time US$25; no recurring fee mentioned. Prepaid cards are not accepted. — [6112435](https://support.google.com/googleplay/android-developer/answer/6112435)
- **Payments profile:** Legal name and address come from the Google Payments profile linked at signup. — [10841920](https://support.google.com/googleplay/android-developer/answer/10841920)

### Inferences
- **Free app:** A merchant/payments profile for payouts and tax forms should not be needed for a free app without monetization. Only the payments profile used to pay the $25 and to verify identity is required. Not confirmed from an official page.
- **Other costs:** Hosting a privacy policy page (free options exist) and an Android test device.
- **Turkey:** The fee is charged in USD to a card, so Turkish bank cards may add currency or foreign-transaction fees.

### Gaps
- No official page found on Turkey-specific requirements (tax info, payments profile) for a free app. Google's Payments Profile support page was not fetched.
- Whether Turkish personal accounts need a public developer phone or address shown on Play, as Korea and some EU/DSA "trader" rules require: not researched. EU DSA trader status applies only if monetizing. Worth checking in Play Console during setup.
