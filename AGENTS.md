This is an Expo/React Native mobile application. Prioritize mobile-first patterns and performance on Android (tested with Expo Go).

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run typecheck (`npx tsc --noEmit`) and tests (`npm test`) before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `app/` at the repo root — every file there is a screen, `_layout.tsx` files define navigators. Do NOT create `src/app/` (Expo Router would prefer it over `app/`). All non-route code (components, hooks, content, domain logic, theme, strings) lives in `src/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Target platform

The app targets Android only and is tested on a phone with Expo Go. iOS, web, EAS builds and development builds are out of scope.

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. Do not add libraries with custom native code; use Expo Go-compatible modules only.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
- User-visible text is never hard-coded. UI strings come from `useLang().t`: `src/strings/tr.ts` is the source, and `src/strings/en.ts` must mirror its keys. Data text such as recipe or item names, steps and amounts comes from `useLang().loc()`.
- New data text fields use `LocalizedText` (`{ tr, en }`) and must be filled in both languages. `validateCatalog` rejects empty or whitespace-only text. Metric unit symbols (g, ml, °C) are not translated.
- Test language default: the jest i18n mocks (`src/test-utils/i18nMocks.ts`) default the device language to `"en"`. Screen tests that expect Turkish text must call `setDeviceLanguage("tr")`, for example in `beforeEach`. Mocks reset before each test.
