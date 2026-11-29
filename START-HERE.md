# Glowtive — full project

```
glowtive/          → mobile app (React Native + Expo)
glowtive-server/   → API (Node.js + Express + SQLite + OpenAI)
```

## Quick start (Windows)
**Terminal 1 — server**
```bash
cd glowtive-server
npm install
copy .env.example .env
```
Edit `.env`: put a random `JWT_SECRET` and your `OPENAI_API_KEY`. (The SQLite database is created automatically — nothing to set up.)
```bash
npm run dev
```
You should see: `SQLite database ready`, `Added 250 products (dataset: 250 products)`, `Glowtive API running on http://localhost:4000`.

**Terminal 2 — app**
```bash
cd glowtive
npm install
npx expo start -c
```
Open it in Expo Go. Sign up and Sign in → a 4-digit code is shown on the code screen (demo mode) and in Terminal 1.

If Windows Firewall asks about Node.js → **Allow** (the phone needs to reach port 4000).
