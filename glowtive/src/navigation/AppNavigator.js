import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SplashScreen from '../screens/SplashScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import WelcomeScreen from '../screens/WelcomeScreen';

import SignUpScreen from '../screens/auth/SignUpScreen';
import SignInScreen from '../screens/auth/SignInScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import OtpScreen from '../screens/auth/OtpScreen';
import ResetPasswordScreen from '../screens/auth/ResetPasswordScreen';

import AllergiesScreen from '../screens/setup/AllergiesScreen';

import MainScreen from '../screens/main/MainScreen';
import ScanUploadScreen from '../screens/scan/ScanUploadScreen';
import ScannerScreen from '../screens/scan/ScannerScreen';
import ProductDetectedScreen from '../screens/product/ProductDetectedScreen';
import ProductDetailScreen from '../screens/product/ProductDetailScreen';
import ProductAnalysisScreen from '../screens/product/ProductAnalysisScreen';
import SearchResultsScreen from '../screens/product/SearchResultsScreen';

const Stack = createNativeStackNavigator();

/*
  Flow (matches the report, chapter 3 + 4.4)
  Splash → Onboarding (every launch, Skip) → Welcome / Main
  Sign Up → Otp (4-digit code) → Main page                     (FR-1.1)
  Sign In → OTP → Main page                                    (FR-1.2)
  Sign In → Forgot password → OTP → Reset password → Sign In   (FR-1.4)
  Main (Home tab) = Choose Category → Allergies (FR-3) → Smart scanning (Camera / Gallery, FR-2.1/2.2)
    → Scanner (AI reads the components, FR-2.3) → Product detected
    → Product analysis (extracted ingredients FR-2.4, analyze FR-4)
    → Alternatives list + Filter (FR-5, FR-6) → Product details
  Profile → Edit profile · My allergies · Sign out (FR-1.3)
*/
export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Splash" screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        <Stack.Screen name="Splash" component={SplashScreen} options={{ animation: 'fade' }} />
        <Stack.Screen name="Onboarding" component={OnboardingScreen} options={{ animation: 'fade' }} />
        <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ animation: 'fade' }} />

        <Stack.Screen name="SignUp" component={SignUpScreen} />
        <Stack.Screen name="SignIn" component={SignInScreen} />
        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
        <Stack.Screen name="Otp" component={OtpScreen} />
        <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />

        <Stack.Screen name="Allergies" component={AllergiesScreen} />

        <Stack.Screen name="Main" component={MainScreen} options={{ animation: 'fade' }} />
        <Stack.Screen name="ScanUpload" component={ScanUploadScreen} />
        <Stack.Screen name="Scanner" component={ScannerScreen} options={{ animation: 'fade' }} />
        <Stack.Screen name="ProductDetected" component={ProductDetectedScreen} options={{ animation: 'fade' }} />
        <Stack.Screen name="ProductAnalysis" component={ProductAnalysisScreen} />
        <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
        <Stack.Screen name="SearchResults" component={SearchResultsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
