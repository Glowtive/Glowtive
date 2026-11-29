# Glowtive — Installation and Setup

Glowtive is an AI-powered mobile application developed as a graduation project at King Saud University.

## Project Structure

- `glowtive/` — Mobile application (React Native + Expo).
- `glowtive-server/` — Backend API (Node.js, Express, SQLite, and OpenAI).

## Prerequisites

- Node.js and npm
- Visual Studio Code
- Expo Go installed on a mobile device
- OpenAI API key
- An active internet connection
- Computer and mobile device connected to the same Wi-Fi network

## Installation Instructions (macOS)

Open the project folder in Visual Studio Code.

### Terminal 1 — Backend Setup

```bash
cd glowtive-server
npm install
cp .env.example .env
```

Open the `.env` file and configure the following variables:

- `JWT_SECRET`: A secure random secret.
- `OPENAI_API_KEY`: A valid OpenAI API key.

The SQLite database is created automatically.

Start the backend server:

```bash
npm run dev
```

Verify that the backend server is running on port 4000.

### Terminal 2 — Frontend Setup

Open a new terminal from the main project folder.

```bash
cd glowtive
npm install
npx expo start -c
```

Scan the displayed QR code using the mobile device to open the application in Expo Go.

## Installation Verification

1. Ensure that the backend server is running.
2. Ensure that the Expo development server is running.
3. Scan the QR code.
4. Verify that the Glowtive welcome screen appears.
5. Test the application features and backend connection.

## OTP Verification

The application currently uses OTP demonstration mode. A four-digit verification code is displayed on the verification screen and in the backend terminal instead of being delivered through SMS.

## Troubleshooting

- Connection errors: Ensure that both devices are connected to the same Wi-Fi network.
- Backend errors: Verify that the backend server is running on port 4000.
- AI service errors: Verify that the OpenAI API key is valid and has sufficient credits.
- QR code errors: Restart the Expo development server using `npx expo start -c`.

## Security

Never share or upload the `.env` file, API keys, or authentication secrets to GitHub.

## GitHub Repository

https://github.com/Glowtive/Glowtive
