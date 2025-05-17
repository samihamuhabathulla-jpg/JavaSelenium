import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import ContactsNavigator from './src/navigation/ContactsNavigator';
import SettingsNavigator from './src/navigation/SettingsNavigator';
import { StyleSheet ,StatusBar} from 'react-native';
import { registerRootComponent } from 'expo';
import { COLORS, LIGHT_COLORS } from './src/components/constants';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import React, { useEffect } from 'react';
import mobileAds from 'react-native-google-mobile-ads';


const Stack = createStackNavigator();

function AppContent() {
  const { theme } = useTheme();
  const colors = theme === 'light' ? LIGHT_COLORS : COLORS;
  useEffect(() => {
    // Initialize AdMob
    mobileAds()
      .initialize()
      .then(adapterStatuses => {
        console.log('AdMob initialized successfully');
      })
      .catch(error => {
        console.error('AdMob initialization failed:', error);
      });
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
      <NavigationContainer>
        <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
        <Stack.Navigator 
          initialRouteName="Contacts"
          screenOptions={{
            headerShown: false,
            animation: 'fade',
            presentation: 'card',
            gestureEnabled: true,
            animationDuration: 300,
            contentStyle: {
              backgroundColor: colors.background
            }
          }}
        >
          <Stack.Screen 
            name="Contacts" 
            component={ContactsNavigator}
            options={{
              gestureEnabled: true,
              contentStyle: {
                backgroundColor: colors.background
              }
            }}
          />
          <Stack.Screen 
            name="Settings" 
            component={SettingsNavigator}
            options={{
              presentation: 'modal',
              gestureEnabled: true,
              animation: 'slide_from_bottom',
              animationDuration: 300,
              contentStyle: {
                backgroundColor: colors.background
              },
              cardStyle: {
                backgroundColor: colors.background
              },
              cardOverlayEnabled: true,
              cardShadowEnabled: true,
              animationTypeForReplace: 'push',
              gestureDirection: 'vertical',
              animationEnabled: true,
              customAnimationOnGesture: true
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

registerRootComponent(App);
export default App;
