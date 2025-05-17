import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Appearance } from 'react-native';``

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [themeMode, setThemeMode] = useState('system'); // 'system', 'light', or 'dark'
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    // Load saved theme mode from AsyncStorage
    loadThemeMode();
  }, []);

  useEffect(() => {
    // Update theme based on themeMode and system appearance
    if (themeMode === 'system') {
      const systemTheme = Appearance.getColorScheme() || 'dark';
      setTheme(systemTheme);
    } else {
      setTheme(themeMode);
    }
  }, [themeMode]);

  // Listen for system theme changes
  useEffect(() => {
    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      if (themeMode === 'system') {
        setTheme(colorScheme || 'dark');
      }
    });

    return () => subscription.remove();
  }, [themeMode]);

  const loadThemeMode = async () => {
    try {
      const savedThemeMode = await AsyncStorage.getItem('themeMode');
      if (savedThemeMode) {
        setThemeMode(savedThemeMode);
      }
    } catch (error) {
      console.error('Error loading theme mode:', error);
    }
  };

  const setThemeModeAndSave = async (newThemeMode) => {
    try {
      setThemeMode(newThemeMode);
      await AsyncStorage.setItem('themeMode', newThemeMode);
    } catch (error) {
      console.error('Error saving theme mode:', error);
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, themeMode, setThemeMode: setThemeModeAndSave }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}; 