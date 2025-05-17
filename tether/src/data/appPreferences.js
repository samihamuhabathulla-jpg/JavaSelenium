import AsyncStorage from '@react-native-async-storage/async-storage';

const PREFERENCES_KEY = '@app_preferences';

// Track first-time usage of apps
const USED_APPS_KEY = '@used_apps';

// Default preferences - all apps set to use native app by default
const defaultPreferences = {
  whatsapp: 'native',
  telegram: 'native',
  signal: 'native',
  instagram: 'native',
  facebook: 'native',
  twitter: 'native',
  linkedin: 'native',
  threads: 'native',
  snapchat: 'native',
  messenger: 'native',
  email: 'native',
};

// Get preferences for all apps
export const getAppPreferences = async () => {
  try {
    const preferences = await AsyncStorage.getItem(PREFERENCES_KEY);
    return preferences ? JSON.parse(preferences) : defaultPreferences;
  } catch (error) {
    console.error('Error getting app preferences:', error);
    return defaultPreferences;
  }
};

// Get preference for a specific app
export const getAppPreference = async (appId) => {
  try {
    const preferences = await getAppPreferences();
    return preferences[appId] || 'native';
  } catch (error) {
    console.error('Error getting app preference:', error);
    return 'native';
  }
};

// Update preference for a specific app
export const updateAppPreference = async (appId, preference) => {
  try {
    const preferences = await getAppPreferences();
    preferences[appId] = preference;
    await AsyncStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
    return true;
  } catch (error) {
    console.error('Error updating app preference:', error);
    return false;
  }
};

// Reset all preferences to default
export const resetAppPreferences = async () => {
  try {
    await AsyncStorage.setItem(PREFERENCES_KEY, JSON.stringify(defaultPreferences));
    return true;
  } catch (error) {
    console.error('Error resetting app preferences:', error);
    return false;
  }
};

// Check if an app is being used for the first time
export const isFirstUse = async (appId) => {
  try {
    const usedApps = await AsyncStorage.getItem(USED_APPS_KEY);
    const usedAppsList = usedApps ? JSON.parse(usedApps) : [];
    return !usedAppsList.includes(appId);
  } catch (error) {
    console.error('Error checking first use:', error);
    return true; // Assume first use if there's an error
  }
};

// Mark an app as used
export const markAsUsed = async (appId) => {
  try {
    const usedApps = await AsyncStorage.getItem(USED_APPS_KEY);
    const usedAppsList = usedApps ? JSON.parse(usedApps) : [];
    
    if (!usedAppsList.includes(appId)) {
      usedAppsList.push(appId);
      await AsyncStorage.setItem(USED_APPS_KEY, JSON.stringify(usedAppsList));
    }
    return true;
  } catch (error) {
    console.error('Error marking app as used:', error);
    return false;
  }
}; 