import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import Settings from '../setting/settings';
import FAQ from '../setting/faq';
import PrivacyPolicy from '../setting/privacy-policy';
import Terms from '../setting/termsOfConditions';
import { COLORS } from '../components/constants';

const Stack = createStackNavigator();

const SettingsNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="SettingsMain"
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        gestureEnabled: true,
        gestureDirection: 'horizontal',
        presentation: 'modal',
        animationDuration: 300,
        contentStyle: {
          backgroundColor: COLORS.background
        },
        cardStyle: {
          backgroundColor: COLORS.background
        },
        cardOverlayEnabled: true,
        cardShadowEnabled: true,
        animationTypeForReplace: 'push',
        animationEnabled: true,
        customAnimationOnGesture: true
      }}
    >
      <Stack.Screen 
        name="SettingsMain" 
        component={Settings}
        options={{
          gestureEnabled: true,
          animation: 'slide_from_bottom',
          gestureDirection: 'vertical',
          contentStyle: {
            backgroundColor: COLORS.background
          },
          cardStyle: {
            backgroundColor: COLORS.background
          },
          cardOverlayEnabled: true,
          cardShadowEnabled: true,
          animationTypeForReplace: 'push',
          animationEnabled: true,
          customAnimationOnGesture: true
        }}
      />
      <Stack.Screen 
        name="FAQ" 
        component={FAQ}
        options={{
          gestureEnabled: true,
          animation: 'slide_from_right',
          contentStyle: {
            backgroundColor: COLORS.background
          },
          cardStyle: {
            backgroundColor: COLORS.background
          },
          cardOverlayEnabled: true,
          cardShadowEnabled: true,
          animationTypeForReplace: 'push',
          animationEnabled: true,
          customAnimationOnGesture: true
        }}
      />
      <Stack.Screen 
        name="PrivacyPolicy" 
        component={PrivacyPolicy}
        options={{
          gestureEnabled: true,
          animation: 'slide_from_right',
          contentStyle: {
            backgroundColor: COLORS.background
          },
          cardStyle: {
            backgroundColor: COLORS.background
          },
          cardOverlayEnabled: true,
          cardShadowEnabled: true,
          animationTypeForReplace: 'push',
          animationEnabled: true,
          customAnimationOnGesture: true
        }}
      />
      <Stack.Screen 
        name="Terms" 
        component={Terms}
        options={{
          gestureEnabled: true,
          animation: 'slide_from_right',
          contentStyle: {
            backgroundColor: COLORS.background
          },
          cardStyle: {
            backgroundColor: COLORS.background
          },
          cardOverlayEnabled: true,
          cardShadowEnabled: true,
          animationTypeForReplace: 'push',
          animationEnabled: true,
          customAnimationOnGesture: true
        }}
      />
    </Stack.Navigator>
  );
};

export default SettingsNavigator; 