# Glowtive — Mobile Application

Glowtive is an AI-powered mobile application that identifies beauty and skincare products, analyzes their ingredients, and recommends suitable alternatives based on user allergies, price, and organic preferences.

Developed as a graduation project at King Saud University.

## Technologies

- React Native
- Expo
- JavaScript
- REST API
- Expo Camera
- Expo Image Picker

## System Requirements

- macOS
- Node.js 22.13 or newer
- npm
- Visual Studio Code
- iPhone with Expo Go installed
- Internet connection

## Local Installation

Before running the mobile application, start the backend server by following the instructions in:

`../glowtive-server/README.md`

The backend server runs on port 4000.

Install the mobile application dependencies:

```bash
npm install
```

Start the Expo development server:

```bash
npx expo start -c
```

Scan the displayed QR code using your iPhone camera and open the application in Expo Go.

Ensure that the computer and iPhone are connected to the same Wi-Fi network.

## Backend Connection

The mobile application communicates with the Glowtive backend through REST API requests.

The application automatically detects the local server address.

If manual configuration is required, set `EXPO_PUBLIC_API_URL` in the `.env` file using `.env.example` as a template.

## Application Features

- User registration and authentication.
- Four-digit OTP verification.
- Password recovery.
- Product category selection.
- Optional allergy information management.
- Product image capture using the device camera.
- Product image upload from the gallery.
- AI-powered product recognition.
- Ingredient analysis and allergy detection.
- Potential irritant warnings.
- Alternative product recommendations.
- Cheaper and organic filters.
- Product details.
- Account information management.
- Sign out.

## Application Navigation

1. Launch the application.
2. Create an account or sign in.
3. Verify the four-digit OTP.
4. Select a product category.
5. Provide allergy information if applicable.
6. Capture or upload a product image.
7. View the recognized product.
8. View the product ingredient analysis.
9. Explore alternative recommendations.
10. Apply cheaper or organic filters if desired.
11. View alternative product details.

Allergy information is optional and can be updated through the user profile.

## OTP Verification

The application operates in OTP demonstration mode.

The four-digit verification code is displayed in the application and printed in the backend terminal.

Actual SMS delivery is not enabled in demonstration mode.

## Project Structure

```text
App.js
src/
  api/
  context/
  utils/
  navigation/
  screens/
    auth/
    setup/
    scan/
    product/
    main/
  components/
  theme/
```

- `api/`: Backend communication and API requests.
- `context/`: Application state and user information.
- `utils/`: Input validation and utility functions.
- `navigation/`: Application navigation.
- `screens/`: Application screens and user interfaces.
- `components/`: Reusable interface components.
- `theme/`: Application colors and fonts.

## Troubleshooting

### Application cannot connect to the server

- Ensure the backend server is running.
- Verify that both devices are connected to the same Wi-Fi network.
- Restart the Expo development server.

### Camera or gallery access is unavailable

- Allow camera and photo library permissions on the device.

### Product recognition fails

- Use a clear image of the product.
- Verify the internet connection.
- Ensure that the backend AI service is configured correctly.

### OTP verification fails

- Verify the displayed code.
- Request a new verification code if necessary.

## GitHub Repository

https://github.com/Glowtive/Glowtive
