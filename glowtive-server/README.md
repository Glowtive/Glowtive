# Glowtive — Backend API

The Glowtive backend manages user authentication, allergy information, AI-powered product recognition, ingredient analysis, and alternative recommendations.

Developed as a graduation project at King Saud University.

## Technologies

- Node.js
- Express.js
- SQLite
- OpenAI API (GPT-4o-mini)
- JSON Web Token (JWT)
- bcrypt

## System Requirements

- Node.js 22.13 or newer
- npm
- Visual Studio Code
- Internet connection
- Valid OpenAI API key for AI-powered recognition

## Local Installation (macOS)

Install the required dependencies:

```bash
npm install
```

Create the environment configuration file:

```bash
cp .env.example .env
```

Configure the following environment variables:

- `PORT`: Backend server port (4000).
- `JWT_SECRET`: A secure random authentication secret.
- `OPENAI_API_KEY`: A valid OpenAI API key.
- `OTP_DEV_MODE`: Set to `true` for demonstration purposes.

Start the backend server:

```bash
npm run dev
```

The backend server runs on:

http://localhost:4000

## Database

Glowtive uses SQLite for local data storage. The database is created automatically when the backend server starts.

Database file:

`data/glowtive.db`

### Database Tables

- `users`: User account information.
- `allergies`: User-specific allergy information.
- `products`: Product details, prices, categories, and images.
- `ingredients`: Product ingredient information.
- `searches`: Internal product scan records.
- `otps`: One-time verification codes.

Passwords are hashed using bcrypt.

## AI Product Recognition

Glowtive integrates the OpenAI API to identify beauty and skincare products from captured or uploaded images.

The AI service processes the image and returns structured product information, including the product name, brand, type, category, and available ingredient information.

If no OpenAI API key is configured, the backend operates in mock mode for demonstration purposes. Mock mode does not perform actual AI product recognition.

## Ingredient Analysis and Allergy Detection

The system compares product ingredients with the user's registered allergy list.

Ingredient matching supports related ingredient names and synonyms. The system also identifies potential irritants and provides warnings for sensitive users.

These warnings are informational and do not guarantee that a product is medically safe for every user.

## Alternative Recommendations

The system recommends products of the same type or related product types when necessary.

Products containing ingredients that match the user's registered allergies are excluded from the recommendations.

Users can apply the following filters:

- Cheaper alternatives
- Organic alternatives
- Both filters together

The cheaper filter compares alternative product prices with the scanned product's reference price. If the original price is unavailable, the system uses a typical price for the relevant product type.

Product prices may be estimated and do not represent live retailer prices.

## OTP Verification

The application uses a four-digit OTP for account verification, sign-in, and password recovery.

When `OTP_DEV_MODE=true`, the verification code is displayed in the application and printed in the backend terminal.

Actual SMS delivery is not enabled in demonstration mode.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/signup | Create an account |
| POST | /api/auth/signin | Sign in |
| POST | /api/auth/verify-otp | Verify OTP |
| POST | /api/auth/resend-otp | Resend OTP |
| POST | /api/auth/forgot-password | Request password recovery |
| POST | /api/auth/reset-password | Reset password |
| POST | /api/auth/signout | Sign out |
| GET | /api/me | Retrieve account information |
| PATCH | /api/me | Update account information |
| POST | /api/me/password | Update password |
| PUT | /api/me/allergies | Update allergy information |
| POST | /api/scan | Analyze a product image |
| GET | /api/products/:id | Retrieve product details and analysis |
| GET | /api/products/:id/alternatives | Retrieve alternative recommendations |

## System Classes

The backend includes the following main classes:

- `User`: Account and allergy management.
- `Product`: Product information and retrieval.
- `Alternatives`: Alternative recommendations and filtering.
- `ImageAnalyzer`: Product image analysis and ingredient extraction.
- `AI`: Ingredient matching, product classification, and recommendation generation.

## Product Dataset

Glowtive includes a product catalog containing beauty and skincare product information.

Additional product information, images, and ingredient lists can be retrieved from Open Beauty Facts using:

```bash
npm run fetch-real-products
```

This operation requires an internet connection.

Product information is subject to availability and may change over time.

Data source:

https://world.openbeautyfacts.org/

## Performance Testing

The backend includes a performance testing script that can be executed using:

```bash
npm run perf
```

The script measures response times, concurrent user loads, CPU usage, and memory consumption.

## Troubleshooting

- Server connection failure: Verify that the backend is running on port 4000.
- AI service failure: Verify the OpenAI API key, available credits, and internet connection.
- Database errors: Verify that the application has permission to access its local data directory.
- OTP verification failure: Check the verification code and request a new code if necessary.

## Security

- Never publish the `.env` file.
- Never expose API keys or authentication secrets.
- Do not upload database files containing user information.
- Do not upload user-submitted product images.
- Use `.env.example` as the environment configuration template.

## GitHub Repository

https://github.com/Glowtive/Glowtive
