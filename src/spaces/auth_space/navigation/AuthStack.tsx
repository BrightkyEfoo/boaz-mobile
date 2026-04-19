import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { OnboardingPage } from '../pages/OnboardingPage';
import { LoginPage } from '../pages/LoginPage';
import { SignUpPage } from '../pages/SignUpPage';
import { OtpVerificationPage } from '../pages/OtpVerificationPage';
import { BasicInfoPage } from '../pages/BasicInfoPage';

const Stack = createNativeStackNavigator();

export function AuthStack(): React.ReactElement {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Onboarding" component={OnboardingPage} />
      <Stack.Screen name="AuthChoice" component={LoginPage} />
      <Stack.Screen name="Login" component={LoginPage} />
      <Stack.Screen name="SignUp" component={SignUpPage} />
      <Stack.Screen name="OtpVerification" component={OtpVerificationPage} />
      <Stack.Screen name="BasicInfo" component={BasicInfoPage} />
    </Stack.Navigator>
  );
}
