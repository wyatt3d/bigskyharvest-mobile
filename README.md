# BigSkyHarvest — Mobile

Expo (React Native) app for iOS + Android. Same Supabase backend as the web app at https://bigskyharvest.vercel.app.

## Stack

- Expo SDK 56 (React Native 0.85, React 19)
- expo-router file-based navigation
- NativeWind v4 (Tailwind for RN)
- Supabase JS SDK with AsyncStorage adapter
- Email OTP (6-digit code) auth — no deep links, no PKCE complexity

## Local development

```bash
pnpm install
pnpm start          # Expo dev server, scan QR with Expo Go app
pnpm ios            # iOS simulator
pnpm android        # Android emulator
```

The Supabase URL + anon key are baked into `app.json` under `expo.extra`. Same backend as production web.

## Project layout

```
app/
  _layout.tsx            # Root Stack + AuthProvider
  index.tsx              # Auth-gated redirect
  login.tsx              # Email entry → sends OTP
  verify.tsx             # 6-digit code entry
  onboarding.tsx         # Role + profile after first login
  (tabs)/
    _layout.tsx          # Bottom tab nav
    index.tsx            # Browse jobs (home)
    post.tsx             # Post a job (farmers only)
    dashboard.tsx        # Your jobs / applications
  job/[id].tsx           # Job detail + apply
components/
  Screen.tsx             # Safe-area wrapper
  JobCard.tsx            # Listing card
  PrimaryButton.tsx
  TextField.tsx
lib/
  supabase.ts            # Client with AsyncStorage
  auth-context.tsx       # Session + profile provider
  types.ts               # Shared types (mirrors web)
```

---

# Shipping to the App Store + Play Store

I (Claude) built the codebase. You need to handle the platform-specific account setup and submissions — Apple and Google won't take credentials from an AI. Here's the exact path.

## One-time prerequisites

### 1. Accounts
- **Apple Developer Program**: https://developer.apple.com/programs/enroll — $99 USD/year
- **Google Play Console**: https://play.google.com/console/signup — $25 USD one-time
- **Expo account**: `eas login` (free, used for builds)

### 2. Install EAS CLI

```bash
pnpm add -g eas-cli
eas login
```

### 3. Link the Expo project

From `~/projects/bigskyharvest-mobile`:

```bash
eas init           # creates the EAS project, writes its ID into app.json
```

### 4. Fill in `eas.json` submit credentials

Open `eas.json` and replace:
- `REPLACE_WITH_YOUR_APPLE_ID` → your Apple ID email
- `REPLACE_WITH_APP_STORE_CONNECT_APP_ID` → from App Store Connect after you create the app there
- `REPLACE_WITH_APPLE_TEAM_ID` → from your Apple Developer account

## iOS — App Store submission

```bash
# 1. Production build (signed in the cloud by EAS)
eas build --platform ios --profile production

# 2. Create the app in App Store Connect (one time):
#    https://appstoreconnect.apple.com → My Apps → "+"
#    Bundle ID: com.bigskyharvest.app
#    Name: BigSkyHarvest

# 3. Submit the build to App Store Connect
eas submit --platform ios --latest

# 4. In App Store Connect:
#    - Add screenshots (6.7", 6.5", 5.5" iPhone — generate from simulator)
#    - Fill description, keywords, category (Business)
#    - Set privacy policy URL (host on bigskyharvest.vercel.app/privacy)
#    - Submit for review
```

Apple review usually takes 24–48 hours.

## Android — Play Store submission

```bash
# 1. Create a Google Play service account for EAS to upload builds:
#    https://docs.expo.dev/submit/android/#creating-a-google-service-account-key
#    Save the JSON key as ./play-store-key.json (gitignored).

# 2. Production build
eas build --platform android --profile production

# 3. Create the app in Play Console (one time):
#    https://play.google.com/console → Create app
#    Package: com.bigskyharvest.app

# 4. Submit
eas submit --platform android --latest

# 5. In Play Console:
#    - Internal testing track first (faster), then Production
#    - Screenshots, store listing copy, privacy policy URL
```

Google review is usually hours to a day.

## What I still need from you

- [ ] Privacy policy page hosted somewhere (`/privacy` route on the web app — easy add)
- [ ] App Store screenshots (5–8 per device size; generate from `pnpm ios` then ⌘S in simulator, or use a tool like Fastlane snapshot)
- [ ] Store listing copy (can reuse the web hero + value props)
- [ ] App icon at 1024×1024 (currently using the Expo template placeholder — `assets/icon.png`)
- [ ] Splash screen at 1242×2436 (template placeholder in `assets/splash.png`)
- [ ] EAS project ID + Apple credentials filled into `app.json` / `eas.json`

If you want me to draft the store listing copy or the privacy policy, just ask.

## Day-to-day updates

Code changes ship to the existing builds via OTA (over-the-air) updates — no app store re-review needed for JS-only changes:

```bash
eas update --branch production --message "Fix job card wage display"
```

Native config changes (adding permissions, native modules, etc.) DO require a new binary build + resubmission.
