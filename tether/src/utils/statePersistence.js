import AsyncStorage from '@react-native-async-storage/async-storage';

const APP_STATE_KEY = '@app_state';

export const saveAppState = async (state) => {
  try {
    const stateToSave = {
      contacts: state.contacts || [],
      tetheredContacts: state.tetheredContacts || [],
      pinnedContacts: state.pinnedContacts || [],
      expandedContacts: Array.from(state.expandedContacts || new Set()),
      lastUpdated: new Date().toISOString()
    };
    await AsyncStorage.setItem(APP_STATE_KEY, JSON.stringify(stateToSave));
    return true;
  } catch (error) {
    console.error('Error saving app state:', error);
    return false;
  }
};

export const loadAppState = async () => {
  try {
    const savedState = await AsyncStorage.getItem(APP_STATE_KEY);
    if (savedState) {
      const parsedState = JSON.parse(savedState);
      // Validate the loaded state
      if (!parsedState || typeof parsedState !== 'object') {
        return null;
      }
      return {
        contacts: Array.isArray(parsedState.contacts) ? parsedState.contacts : [],
        tetheredContacts: Array.isArray(parsedState.tetheredContacts) ? parsedState.tetheredContacts : [],
        pinnedContacts: Array.isArray(parsedState.pinnedContacts) ? parsedState.pinnedContacts : [],
        expandedContacts: new Set(Array.isArray(parsedState.expandedContacts) ? parsedState.expandedContacts : []),
        lastUpdated: parsedState.lastUpdated || new Date().toISOString()
      };
    }
    return null;
  } catch (error) {
    console.error('Error loading app state:', error);
    return null;
  }
};

export const clearAppState = async () => {
  try {
    await AsyncStorage.removeItem(APP_STATE_KEY);
    return true;
  } catch (error) {
    console.error('Error clearing app state:', error);
    return false;
  }
}; 