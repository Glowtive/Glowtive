# Glowtive API (glowtive-server)

Node.js + Express + **SQLite** + OpenAI (gpt-4o-mini vision).

Needs **Node.js 22.13 or newer** (SQLite is built into Node — nothing else to install).

## Run locally
```bash
npm install
cp .env.example .env      # Windows: copy .env.example .env   → then edit values
npm run dev               # or: npm start
```
On first start the server seeds the 250-product catalog. `npm run seed` wipes and re-seeds them.

### Database (SQLite)
Nothing to install or configure. On first start the server creates `data/glowtive.db` (one file) with all tables.
To start fresh, stop the server and delete the `data` folder. To look inside, open the file with **DB Browser for SQLite** (free).

### OpenAI
Put your key in `OPENAI_API_KEY`. Without a key the server runs in **mock mode** (random catalog product, no real recognition) so the app can still be demoed.

### OTP
`OTP_DEV_MODE=true` → the 4-digit code is returned to the app and printed in the server log (no SMS cost).
For real SMS, implement `sendSms()` in `src/services/otp.js` and set `OTP_DEV_MODE=false`.

## API
| Method | Path | Auth | Body / query | Requirement |
|---|---|---|---|---|
| POST | /api/auth/signup | – | name, phone, password → account created + 4-digit code sent | FR-1.1 |
| POST | /api/auth/signin | – | phone, password → OTP sent | FR-1.2 |
| POST | /api/auth/verify-otp | – | phone, code, purpose (`signup` / `signin` → token, `reset` → resetToken) | FR-1.1 / FR-1.2 / FR-1.4 |
| POST | /api/auth/resend-otp | – | phone, purpose | |
| POST | /api/auth/forgot-password | – | phone → OTP sent | FR-1.4 |
| POST | /api/auth/reset-password | – | resetToken, password | FR-1.4 |
| POST | /api/auth/signout | – | | FR-1.3 |
| GET / PATCH | /api/me | ✔ | name, phone | Edit account |
| POST | /api/me/password | ✔ | password | Edit account |
| PUT | /api/me/allergies | ✔ | allergies[] | FR-3.1, FR-3.2 |
| GET | /api/me/scans | ✔ | scan history | |
| POST | /api/scan | ✔ | photo (base64 JSON or multipart `image`) + category | FR-2.1–2.4 |
| GET | /api/products/:id | ✔ | product + ingredient analysis for this user | FR-4.1–4.4 |
| GET | /api/products/:id/alternatives | ✔ | `?filter=cheaper,organic&sort=price_asc&page=1&limit=10` | FR-5, FR-6 |

Errors: `{ "error": "code", "message": "…", "fields"?: {…} }` (e.g. `not_found`, `wrong_password`, `phone_exists`, `invalid_code`).

## How a scan works
1. App uploads the photo → saved in `/uploads`.
2. OpenAI vision gets the photo + the catalog list and returns structured JSON: is it a product? brand, name, type, category, ingredients, matched catalog id.
3. Not a product → app shows the "non-product image" popup.
4. Product → matched catalog product, or a new product saved from the AI answer.
5. Ingredients are checked against the user's allergies (with INCI synonyms, e.g. *parabens* → methylparaben…) and common irritants.
6. Alternatives = same category, no user allergens, filtered (organic) / sorted (cheapest).

## Database (SQLite tables — same as the report's schema)
- **users** — user_id, name, phone_number (unique), password_hash (bcrypt)
- **allergies** — allergy_id, user_id → users, allergy_name (one row per allergy)
- **products** — product_id, brand, name, type, category, is_organic, price (SAR), image_url, source (seed / ai)
- **ingredients** — ingredient_id, product_id → products, ingredient_name (one row per ingredient)
- **searches** — search_id, user_id → users, product_id → products, category, image_url, result
- **otps** — one-time codes for sign in and reset password (hashed, 5 minutes)

The dataset has **250 products** (`src/seed/products.js` + `products-more.js`). Every product has one of the fixed
types in `src/services/productTypes.js`, and alternatives are always the **same type** as the scanned product.

## Deploy (free) — Render
1. Push this folder to GitHub.
2. render.com → New → Web Service → repo → Build `npm install`, Start `npm start`.
3. Add the env variables from `.env` (a long random `JWT_SECRET`, your `OPENAI_API_KEY`).
4. In the app, set `EXPO_PUBLIC_API_URL=https://<your-service>.onrender.com`.

Note: Render's free disk is temporary, so the SQLite file and uploaded photos reset when the service restarts (fine for a demo). For a permanent deployment add a Render Disk and set `DB_PATH=/var/data/glowtive.db`.

## Product images
Every dataset product has a packshot image in `public/product-images/` (served at `/product-images/<name>.png`).
They are added automatically when the server starts. To regenerate them after changing the dataset: `node src/seed/generate-product-images.mjs` (needs Playwright).

## Classes (Class Diagram, report 3.3.4)
`src/classes/` has the 5 classes of the class diagram, with the same names:

| Class | Attributes | Methods |
|---|---|---|
| `User` | PhoneNumber, Name, AllergyList, Password | SignUp(), SignIn(), SignOut(), ProvideProductImage(), SetAllergyInformation(), EditAccountInformation(), ResetPassword() |
| `Product` | ProductID, Name, Price, Category, Ingredient | FindByID() |
| `Alternatives` | AlterPrice, AlterID, IsOrganic | comparePrice(), CheckOrganic(), FilterByPrice(), FilterByOrganic(), FilterByAllergy(), GetAlternativeDetails() |
| `ImageAnalyzer` | AnalysisStatus, ImageID | AnalyzeImage(), CheckAnalysisStatus(), ExtractIngredients() |
| `AI` | – | AnalyzeIngredients(), MatchAllergens(), CheckProductSafety(), GenerateAlternatives(), MatchIngredient() |

Flow: `User.ProvideProductImage()` → `ImageAnalyzer.AnalyzeImage()` (uses `AI`) → `AI.MatchAllergens()` / `AI.CheckProductSafety()`
→ `AI.GenerateAlternatives()` → `Alternatives.FilterByAllergy() / FilterByPrice() / FilterByOrganic()` → `GetAlternativeDetails()`.

## Real products with real photos
```
npm run fetch-real-products
```
Downloads 350 real products (real photo + real ingredient list) from Open Beauty Facts (open database, CC BY-SA)
into `src/seed/real-products.json` and `public/product-images/real/`. The next server start switches the database
to these products automatically. Needs internet, takes about 10–12 minutes, run it once.

## Performance test (report 7.3)
```
npm run perf
```
Measures the response time of every function, a load test with 10/50/100 users, CPU and memory → `perf-results.json`.
