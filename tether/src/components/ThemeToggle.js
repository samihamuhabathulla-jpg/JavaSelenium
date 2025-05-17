import React from 'react';
import { TouchableOpacity, StyleSheet, View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { COLORS, LIGHT_COLORS } from './constants';

const ThemeToggle = () => {
  const { theme, themeMode, setThemeMode } = useTheme();
  const colors = theme === 'light' ? LIGHT_COLORS : COLORS;

  const getNextThemeMode = () => {
    switch (themeMode) {
      case 'system':
        return 'light';
      case 'light':
        return 'dark';
      case 'dark':
        return 'system';
      default:
        return 'system';
    }
  };

  const getThemeIcon = () => {
    switch (themeMode) {
      case 'system':
        return 'phone-portrait-outline';
      case 'light':
        return 'sunny';
      case 'dark':
        return 'moon';
      default:
        return 'phone-portrait-outline';
    }
  };

  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor: colors.card }]}
      onPress={() => setThemeMode(getNextThemeMode())}
      accessibilityLabel={`Switch to ${getNextThemeMode()} mode`}
      accessibilityRole="button"
    >
      <Ionicons
        name={getThemeIcon()}
        size={24}
        color={colors.textPrimary}
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
});

export default ThemeToggle; 