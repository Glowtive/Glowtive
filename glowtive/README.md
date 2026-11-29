# Glowtive — Mobile App

React Native + Expo (JavaScript). Talks to **glowtive-server** (Express + SQLite + OpenAI).

## Run
1. Start the server first (see `../glowtive-server/README.md`) → it listens on port **4000**.
2. Then:
```bash
npm install
npx expo start
```
Scan the QR code with **Expo Go** (phone on the same Wi-Fi as the computer).
The app finds the server automatically at `http://<computer-ip>:4000`.
If you use `--tunnel` or a deployed server, set `EXPO_PUBLIC_API_URL` in `.env` (see `.env.example`).

## Flow (matches the report)
```
Splash → Onboarding → Welcome → Sign Up → OTP code → Main page
                               Sign In → OTP → Main page · Forgot password → OTP → Reset password
Main page = What are you looking for? (category) → Allergies → Smart scanning (Camera / Gallery)
  → AI reads the components → Product detected → Product analysis (ingredients + Analyze)
  → Find alternatives → results (Filter: Cheaper / Organic / both, Sort, Load more) → Product details
Profile → Edit profile · My allergies · Scan history · Sign out
```

## Structure
```
App.js                        fonts + providers + navigation
src/api/client.js             API calls, token storage, server URL
src/context/AppContext.js     signed-in user + auth/profile/preferences actions
src/utils/validation.js       phone / name / password / letters-only rules
src/navigation/               stack navigator
src/screens/auth/             SignUp, SignIn, ForgotPassword, Otp, ResetPassword
src/screens/setup/            LookingFor, Priorities, Allergies
src/screens/scan/             ScanIntro, ScanUpload, Scanner (camera)
src/screens/product/          ProductDetected, ProductDetail, SearchResults (+ filter sheet)
src/screens/main/             MainScreen (tabs), HomeTab, ProfileTab, EditProfile
src/components/               shared UI kit
src/theme/                    colors + fonts
```

## Build a real app (APK / iPhone)
`npx expo run:android` (Android Studio) or EAS Build (`npx eas build`). For a release build use a deployed **https** server URL.
