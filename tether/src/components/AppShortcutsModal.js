import React, { useCallback, useMemo, memo, useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView, Platform, Linking } from 'react-native';
import { Ionicons, FontAwesome6 } from '@expo/vector-icons';
import { COLORS, LIGHT_COLORS } from './constants';
import { APP_SHORTCUTS } from '../data/appShortcuts';
import { getAppPreference, updateAppPreference, isFirstUse, markAsUsed } from '../data/appPreferences';
import { useTheme } from '../context/ThemeContext';
import { getTextStyle, scaleDimension } from '../utils/textScaling';

// Moved to ../data/appShortcuts.js for better code organization and reusability

/**
 * Modal component that displays app shortcuts for quick access to various applications
 * @param {Object} props - Component props
 * @param {boolean} props.visible - Controls modal visibility
 * @param {Function} props.onClose - Handler for closing the modal
 * @param {Function} props.onSelectApp - Handler for when an app is selected
 * @returns {React.ReactElement} - Rendered component
 */
function AppShortcutsModal({ visible, onClose, onSelectApp }) {
  const { theme } = useTheme();
  const colors = theme === 'light' ? LIGHT_COLORS : COLORS;
  const [showChoiceDialog, setShowChoiceDialog] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [isListView, setIsListView] = useState(false);

  // Unified app press handler for both grid and list views
  const unifiedAppPress = useCallback(async (app) => {
    try {
      // Special handling for email
      if (app.id === 'email') {
        try {
          await Linking.openURL(Platform.select({
            ios: 'message://',
            android: 'android-app://com.google.android.gm'
          }));
          onClose();
          return;
        } catch (error) {
          onSelectApp(app);
          return;
        }
      }
      // Check if it's the first time using this app
      const firstUse = await isFirstUse(app.id);
      if (firstUse) {
        setSelectedApp(app);
        setShowChoiceDialog(true);
        return;
      }
      // Get user preference for this app
      const preference = await getAppPreference(app.id);
      if (preference === 'native') {
        try {
          await Linking.openURL(app.urlScheme);
          onClose();
          return;
        } catch (error) {
          setSelectedApp(app);
          setShowChoiceDialog(true);
        }
      } else {
        try {
          await Linking.openURL(app.webUrl);
          onClose();
          return;
        } catch (error) {
          setSelectedApp(app);
          setShowChoiceDialog(true);
        }
      }
    } catch (error) {
      onSelectApp(app);
    }
  }, [onClose, onSelectApp]);

  // Use unified handler for both grid and list
  const handleAppPress = unifiedAppPress;
  const handleAppSettingsPress = unifiedAppPress;

  const handleAppChoice = useCallback(async (choice) => {
    if (selectedApp) {
      await markAsUsed(selectedApp.id);
      await updateAppPreference(selectedApp.id, choice);
      setShowChoiceDialog(false);
      setSelectedApp(null); // Reset selected app after choice
      try {
        if (choice === 'native') {
          await Linking.openURL(selectedApp.urlScheme);
        } else {
          await Linking.openURL(selectedApp.webUrl);
        }
        onClose();
      } catch (error) {
        onSelectApp(selectedApp);
      }
    }
  }, [selectedApp, onClose, onSelectApp]);

  const handleAppLongPress = useCallback((app) => {
    console.log(`Long press on ${app.id}`);
    setSelectedApp(app);
    setShowChoiceDialog(true);
  }, []);

  const handleSettingsPress = useCallback(() => {
    setIsListView(!isListView);
    setShowSettings(!showSettings);
  }, [isListView, showSettings]);

  // Memoize the grid of app shortcuts to prevent unnecessary re-renders
  const appShortcutsGrid = useMemo(() => (
    <View style={styles.shortcutsGrid}>
      {APP_SHORTCUTS.map((app) => (
        <TouchableOpacity
          key={app.id}
          style={styles.shortcutItem}
          onPress={() => handleAppPress(app)}
          onLongPress={() => handleAppLongPress(app)}
          delayLongPress={500}
          accessible={true}
          accessibilityLabel={`Open ${app.name}. Long press to change how to open it.`}
          accessibilityRole="button"
        >
          <View 
            style={[styles.iconContainer, { backgroundColor: app.color }]}
          >
            {app.icon === 'square-x-twitter' || app.icon === 'threads' || app.icon === 'signal-messenger'  || app.icon === 'discord'? (
              <FontAwesome6 name={app.icon} size={24} color="#FFFFFF" />
            ) : (
              <Ionicons name={app.icon} size={24} color="#FFFFFF" />
            )}
          </View>
          <Text style={[styles.shortcutName, { color: theme === 'light' ? '#000000' : colors.textPrimary }]}>{app.name}</Text>
        </TouchableOpacity>
      ))}
    </View>
  ), [handleAppPress, handleAppLongPress, theme, colors]);

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={onClose}
      statusBarTranslucent={true}
    >
      <View style={[styles.modalOverlay, { backgroundColor: theme === 'light' ? 'rgba(0, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.7)' }]}>
        <TouchableOpacity 
          style={styles.modalOverlay} 
          activeOpacity={1} 
          onPress={onClose}
        >
          <TouchableOpacity 
            activeOpacity={1} 
            onPress={(e) => e.stopPropagation()}
          >
            <View style={[styles.modalContent, { 
              backgroundColor: theme === 'light' ? '#e6e4ff' : colors.card,
              borderColor: theme === 'light' ? '#d1ceff' : colors.border,
              borderWidth: 1,
            }]}>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: theme === 'light' ? '#000000' : colors.textPrimary }]}>Quick Access</Text>
                <View style={styles.headerButtons}>
                  <TouchableOpacity 
                    onPress={handleSettingsPress} 
                    style={styles.settingsButton}
                    accessible={true}
                    accessibilityLabel={isListView ? "Show grid view" : "Show list view"}
                    accessibilityRole="button"
                  >
                    <Ionicons 
                      name={isListView ? "grid-outline" : "list-outline"} 
                      size={24} 
                      color={theme === 'light' ? '#000000' : colors.textPrimary} 
                    />
                  </TouchableOpacity>
                </View>
              </View>
              
              {showSettings ? (
                <ScrollView 
                  style={styles.settingsContainer}
                  showsVerticalScrollIndicator={false}
                >
                   {APP_SHORTCUTS.map((app) => (
                    <TouchableOpacity
                      key={app.id}
                      style={[styles.settingsItem, { 
                        backgroundColor: theme === 'light' ? '#d1ceff' : colors.background,
                        borderColor: theme === 'light' ? '#d1ceff' : colors.border
                      }]}
                      onPress={() => handleAppSettingsPress(app)}
                      onLongPress={() => handleAppLongPress(app)}
                      delayLongPress={500}
                    >
                      <View style={styles.settingsItemContent}>
                        <View style={[styles.settingsIconContainer, { backgroundColor: app.color }]}>
                          {app.icon === 'square-x-twitter' || app.icon === 'threads' || app.icon === 'signal-messenger'  || app.icon === 'discord'? (
                            <FontAwesome6 name={app.icon} size={20} color="#FFFFFF" />
                          ) : (
                            <Ionicons name={app.icon} size={20} color="#FFFFFF" />
                          )}
                        </View>
                        <Text style={[styles.settingsItemText, { color: theme === 'light' ? '#000000' : colors.textPrimary }]}>{app.name}</Text>
                      </View>
                      <Ionicons name="chevron-forward" size={20} color={theme === 'light' ? '#666666' : colors.textSecondary} />
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              ) : (
                <ScrollView 
                  style={styles.shortcutsContainer}
                  showsVerticalScrollIndicator={false}
                >
                  {appShortcutsGrid}
                </ScrollView>
              )}

              {showChoiceDialog && selectedApp && (
                <Modal
                  visible={showChoiceDialog}
                  transparent={true}
                  animationType="fade"
                  onRequestClose={() => setShowChoiceDialog(false)}
                >
                  <View style={[styles.choiceDialogOverlay, { backgroundColor: theme === 'light' ? 'rgba(0, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.7)' }]}>
                    <View style={[styles.choiceDialogContent, { 
                      backgroundColor: theme === 'light' ? '#e6e4ff' : colors.card,
                      borderColor: theme === 'light' ? '#d1ceff' : colors.border
                    }]}>
                      <View style={[styles.choiceDialogIconContainer, { backgroundColor: selectedApp.color }]}>
                        {selectedApp.id === 'discord' ? (
                          <FontAwesome6 name="discord" size={32} color="#FFFFFF" />
                        ) : selectedApp.icon === 'square-x-twitter' || selectedApp.icon === 'threads' || selectedApp.icon === 'signal-messenger' ? (
                          <FontAwesome6 name={selectedApp.icon} size={32} color="#FFFFFF" />
                        ) : (
                          <Ionicons name={selectedApp.icon} size={32} color="#FFFFFF" />
                        )}
                      </View>
                      <Text style={[styles.choiceDialogTitle, { color: theme === 'light' ? '#000000' : colors.textPrimary }]}>
                        How would you like to open {selectedApp.name}?
                      </Text>
                      <TouchableOpacity
                        style={[styles.choiceButton, { backgroundColor: selectedApp.color }]}
                        onPress={() => handleAppChoice('native')}
                      >
                        <Text style={styles.choiceButtonText}>Open App</Text>
                      </TouchableOpacity>
                      {selectedApp.id !== 'whatsapp' && selectedApp.id !== 'telegram' && selectedApp.id !== 'signal' && selectedApp.id !== 'messenger' && (
                        <TouchableOpacity
                          style={[styles.choiceButton, { backgroundColor: selectedApp.color }]}
                          onPress={() => handleAppChoice('web')}
                        >
                          <Text style={styles.choiceButtonText}>Open Web Version</Text>
                        </TouchableOpacity>
                      )}
                      <TouchableOpacity
                        style={[styles.choiceCancelButton, { 
                          backgroundColor: theme === 'light' ? '#d1ceff' : colors.background,
                          borderColor: theme === 'light' ? '#d1ceff' : colors.border
                        }]}
                        onPress={() => setShowChoiceDialog(false)}
                      >
                        <Text style={[styles.choiceCancelButtonText, { color: theme === 'light' ? '#000000' : colors.textPrimary }]}>Cancel</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </Modal>
              )}
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

// Memoize the component to prevent unnecessary re-renders
export default memo(AppShortcutsModal);

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '80%',
    maxHeight: '120%',
    borderRadius: scaleDimension(20),
    padding: scaleDimension(20),
    borderWidth: 1,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: scaleDimension(2) },
    shadowOpacity: 0.2,
    shadowRadius: scaleDimension(8),
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: scaleDimension(20),
  },
  modalTitle: {
    ...getTextStyle('h3', '700'),
  },
  shortcutsContainer: {
    maxHeight: scaleDimension(400),
  },
  shortcutsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    padding: scaleDimension(10),
    gap: scaleDimension(10),
  },
  shortcutItem: {
    width: '30%',
    alignItems: 'center',
    marginBottom: scaleDimension(20),
  },
  iconContainer: {
    width: scaleDimension(50),
    height: scaleDimension(50),
    borderRadius: scaleDimension(30),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: scaleDimension(8),
    position: 'relative',
  },
  shortcutName: {
    ...getTextStyle('bodyMedium'),
    textAlign: 'center',
  },
  choiceDialogOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  choiceDialogContent: {
    width: '80%',
    borderRadius: scaleDimension(20),
    padding: scaleDimension(20),
    alignItems: 'center',
    borderWidth: 1,
  },
  choiceDialogIconContainer: {
    width: scaleDimension(64),
    height: scaleDimension(64),
    borderRadius: scaleDimension(32),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: scaleDimension(16),
  },
  choiceDialogTitle: {
    ...getTextStyle('h4', '600'),
    marginBottom: scaleDimension(20),
    textAlign: 'center',
  },
  choiceButton: {
    width: '100%',
    padding: scaleDimension(16),
    borderRadius: scaleDimension(12),
    alignItems: 'center',
    marginBottom: scaleDimension(12),
  },
  choiceButtonText: {
    ...getTextStyle('bodyLarge', '600', '#FFFFFF'),
  },
  choiceCancelButton: {
    width: '100%',
    padding: scaleDimension(16),
    borderRadius: scaleDimension(12),
    alignItems: 'center',
    borderWidth: 1,
  },
  choiceCancelButtonText: {
    ...getTextStyle('bodyLarge', '600'),
  },
  settingsContainer: {
    maxHeight: scaleDimension(400),
    width: '100%',
  },
  settingsTitle: {
    ...getTextStyle('h4', '600'),
    marginBottom: scaleDimension(16),
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: scaleDimension(16),
    borderRadius: scaleDimension(12),
    marginBottom: scaleDimension(8),
    borderWidth: 1,
    width: '100%',
  },
  settingsItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingsIconContainer: {
    width: scaleDimension(40),
    height: scaleDimension(40),
    borderRadius: scaleDimension(20),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scaleDimension(12),
  },
  settingsItemText: {
    ...getTextStyle('bodyLarge', '500'),
  },
  settingsButton: {
    padding: scaleDimension(8),
    marginRight: scaleDimension(8),
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
}); 