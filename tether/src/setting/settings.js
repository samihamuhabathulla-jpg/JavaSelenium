import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, Linking, SafeAreaView, Modal, StatusBar, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, LIGHT_COLORS } from '../components/constants.js';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../context/ThemeContext';
import ThemeToggle from '../components/ThemeToggle';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { getTextStyle, scaleDimension } from '../utils/textScaling';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: scaleDimension(12),
    paddingTop: Platform.OS === 'android' ? scaleDimension(32) : scaleDimension(12),
    borderBottomWidth: 1,
  },
  backButton: {
    padding: scaleDimension(4),
    marginRight: scaleDimension(8),
  },
  headerTitle: {
    ...getTextStyle('h3', '600'),
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    padding: scaleDimension(16),
  },
  section: {
    marginBottom: scaleDimension(24),
  },
  sectionTitle: {
    ...getTextStyle('bodyLarge', '600'),
    marginBottom: scaleDimension(12),
    marginLeft: scaleDimension(4),
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: scaleDimension(16),
    borderRadius: scaleDimension(12),
    marginBottom: scaleDimension(8),
  },
  menuItemText: {
    flex: 1,
    ...getTextStyle('bodyLarge'),
    marginLeft: scaleDimension(12),
  },
  infoCard: {
    padding: scaleDimension(16),
    borderRadius: scaleDimension(12),
  },
  infoText: {
    ...getTextStyle('bodyMedium'),
    marginBottom: scaleDimension(8),
  },
  versionText: {
    ...getTextStyle('caption'),
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCard: {
    width: '85%',
    borderRadius: scaleDimension(24),
    padding: scaleDimension(24),
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: scaleDimension(4) },
    shadowOpacity: 0.3,
    shadowRadius: scaleDimension(12),
    elevation: 5,
  },
  modalIconContainer: {
    marginBottom: scaleDimension(16),
  },
  modalIconBackground: {
    width: scaleDimension(64),
    height: scaleDimension(64),
    borderRadius: scaleDimension(32),
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    ...getTextStyle('h3', '700'),
    marginBottom: scaleDimension(8),
    textAlign: 'center',
  },
  modalDescription: {
    ...getTextStyle('bodyLarge'),
    textAlign: 'center',
    marginBottom: scaleDimension(24),
    lineHeight: scaleDimension(22),
  },
  modalButtonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    gap: scaleDimension(12),
  },
  modalButton: {
    flex: 1,
    paddingVertical: scaleDimension(14),
    borderRadius: scaleDimension(12),
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    borderWidth: 1,
  },
  clearButton: {
    backgroundColor: COLORS.warning,
  },
  buttonText: {
    ...getTextStyle('bodyLarge', '600'),
    color: COLORS.textLight,
  },
  successAnimation: {
    width: scaleDimension(48),
    height: scaleDimension(48),
    borderRadius: scaleDimension(24),
    backgroundColor: COLORS.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: scaleDimension(16),
  },
  successCheckmark: {
    transform: [{ scale: .5 }],
  },
});

export default function SettingsScreen() {
  const navigation = useNavigation();
  const { theme, themeMode } = useTheme();
  const colors = theme === 'light' ? LIGHT_COLORS : COLORS;
  const [showClearDataModal, setShowClearDataModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const insets = useSafeAreaInsets();

  const handleBack = () => {
    navigation.goBack();
  };

  const handleClearData = () => {
    setShowClearDataModal(true);
  };

  const clearAllData = async () => {
    try {
      await AsyncStorage.clear();
      setShowClearDataModal(false);
      setShowSuccessModal(true);
      setTimeout(() => {
        setShowSuccessModal(false);
        navigation.reset({
          index: 0,
          routes: [{ name: 'Contacts' }],
        });
      }, 2000);
    } catch (error) {
      Alert.alert('Error', 'Failed to clear data');
    }
  };

  const handleExportData = async () => {
    try {
      const data = await AsyncStorage.getItem('tetheredContacts');
      const pinnedData = await AsyncStorage.getItem('pinnedContacts');
      const exportData = {
        tetheredContacts: JSON.parse(data || '[]'),
        pinnedContacts: JSON.parse(pinnedData || '[]'),
        exportDate: new Date().toISOString()
      };
      const json = JSON.stringify(exportData, null, 2);
      const fileUri = FileSystem.cacheDirectory + `twinle-export-${Date.now()}.txt`;
      await FileSystem.writeAsStringAsync(fileUri, json, { encoding: FileSystem.EncodingType.UTF8 });
      await Sharing.shareAsync(fileUri, {
        mimeType: 'text/plain',
        dialogTitle: 'Export Twinle Data',
        UTI: 'public.plain-text',
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to export data');
    }
  };

  const handleContactSupport = () => {
    Linking.openURL('mailto:info.twinle@gmail.com');
  };

  const renderClearDataModal = () => (
    <Modal
      visible={showClearDataModal}
      transparent={true}
      animationType="fade"
      onRequestClose={() => setShowClearDataModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={[styles.modalCard, { 
          backgroundColor: theme === 'light' ? '#e6e4ff' : colors.card,
          borderColor: theme === 'light' ? '#d1ceff' : colors.border,
          borderWidth: theme === 'light' ? 1 : 0,
          shadowColor: theme === 'light' ? 'rgba(0, 0, 0, 0.15)' : '#000',
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: theme === 'light' ? 0.15 : 0.2,
          shadowRadius: theme === 'light' ? 6 : 8,
          elevation: theme === 'light' ? 2 : 3,
          ...(theme === 'light' && {
            borderWidth: 0,
            shadowColor: 'rgba(0, 0, 0, 0.2)',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.2,
            shadowRadius: 8,
            elevation: 4,
            borderTopWidth: 1,
            borderTopColor: 'rgba(255, 255, 255, 0.8)',
            borderLeftWidth: 1,
            borderLeftColor: 'rgba(255, 255, 255, 0.8)',
            borderRightWidth: 1,
            borderRightColor: 'rgba(0, 0, 0, 0.05)',
            borderBottomWidth: 1,
            borderBottomColor: 'rgba(0, 0, 0, 0.05)',
          })
        }]}>
          <View style={styles.modalIconContainer}>
            <View style={[styles.modalIconBackground, { backgroundColor: (theme === 'light' ? '#D32F2F' : colors.warning) + '20' }]}>
              <Ionicons name="trash-outline" size={32} color={theme === 'light' ? '#D32F2F' : colors.warning} />
            </View>
          </View>
          
          <Text style={[styles.modalTitle, { color: theme === 'light' ? '#000000' : colors.textPrimary }]}>Clear All Data</Text>
          <Text style={[styles.modalDescription, { color: theme === 'light' ? '#666666' : colors.textSecondary }]}>
            This will permanently delete all your contacts and social media links. This action cannot be undone.
          </Text>
          
          <View style={styles.modalButtonRow}>
            <TouchableOpacity 
              style={[styles.modalButton, styles.cancelButton, { 
                backgroundColor: theme === 'light' ? '#d1ceff' : colors.background,
                borderColor: theme === 'light' ? '#d1ceff' : colors.border 
              }]}
              onPress={() => setShowClearDataModal(false)}
            >
              <Text style={[styles.buttonText, { color: theme === 'light' ? '#000000' : colors.textPrimary }]}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.modalButton, styles.clearButton, { 
                backgroundColor: theme === 'light' ? '#D32F2F' : COLORS.warning 
              }]}
              onPress={clearAllData}
            >
              <Text style={styles.buttonText}>Clear All Data</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  const renderSuccessModal = () => (
    <Modal
      visible={showSuccessModal}
      transparent={true}
      animationType="fade"
      onRequestClose={() => {
        setShowSuccessModal(false);
        navigation.navigate('Contacts');
      }}
    >
      <View style={styles.modalOverlay}>
        <View style={[styles.modalCard, { backgroundColor: colors.card }]}>
          <View style={styles.modalIconContainer}>
            <View style={[styles.modalIconBackground, { backgroundColor: colors.success + '20' }]}>
              <Ionicons name="checkmark-circle-outline" size={32} color={colors.success} />
            </View>
          </View>
          
          <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Success!</Text>
          <Text style={[styles.modalDescription, { color: colors.textSecondary }]}>
            All your data has been cleared successfully.
          </Text>
          
          <View style={[styles.successAnimation, { backgroundColor: colors.success }]}>
            <View style={styles.successCheckmark}>
              <Ionicons name="checkmark" size={24} color={colors.textLight} />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme === 'light' ? '#e6e4ff' : colors.background }]}>
      <StatusBar
        style={theme === 'dark' ? 'light' : 'dark'}
        backgroundColor={colors.primary}
        translucent={false}
      />
      <SafeAreaView style={styles.safeArea}>
        <View
          style={[
            styles.header,
            {
              backgroundColor: colors.primary,
              borderBottomColor:
                theme === 'light' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
            },
          ]}
        >
          <TouchableOpacity onPress={handleBack} style={styles.backButton} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={22} color={colors.textLight} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.textLight }]}>Settings</Text>
        </View>

        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + scaleDimension(16) }]}
          showsVerticalScrollIndicator={true}
          bounces={true}
        >
          <View style={styles.content}>
            {/* Appearance Section */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Appearance</Text>
              <View style={[styles.menuItem, { backgroundColor: theme === 'light' ? '#d1ceff' : colors.card }]}>
                <Ionicons name={themeMode === 'system' ? 'phone-portrait-outline' : themeMode === 'dark' ? 'moon' : 'sunny'} size={24} color={colors.primary} />
                <Text style={[styles.menuItemText, { color: colors.textPrimary }]}>Theme</Text>
                <Text style={[styles.menuItemText, { color: colors.textSecondary, marginLeft: 0 }]}>
                  {themeMode === 'system' ? 'Device' : themeMode === 'dark' ? 'Dark' : 'Light'}
                </Text>
                <ThemeToggle />
              </View>
            </View>

            {/* Data Management Section */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Data Management</Text>
              <TouchableOpacity style={[styles.menuItem, { backgroundColor: theme === 'light' ? '#d1ceff' : colors.card }]} onPress={handleClearData}>
                <Ionicons name="trash-outline" size={24} color={theme === 'light' ? '#D32F2F' : colors.warning} />
                <Text style={[styles.menuItemText, { color: theme === 'light' ? '#D32F2F' : colors.warning }]}>Clear All Data</Text>
                <Ionicons name="chevron-forward" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
              <TouchableOpacity style={[styles.menuItem, { backgroundColor: theme === 'light' ? '#d1ceff' : colors.card }]} onPress={handleExportData}>
                <Ionicons name="download-outline" size={24} color={colors.primary} />
                <Text style={[styles.menuItemText, { color: colors.textPrimary }]}>Export Data</Text>
                <Ionicons name="chevron-forward" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            {/* Legal Section */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Legal</Text>
              <TouchableOpacity style={[styles.menuItem, { backgroundColor: theme === 'light' ? '#d1ceff' : colors.card }]} onPress={() => navigation.navigate('PrivacyPolicy')}>
                <Ionicons name="shield-checkmark-outline" size={24} color={colors.primary} />
                <Text style={[styles.menuItemText, { color: colors.textPrimary }]}>Privacy Policy</Text>
                <Ionicons name="chevron-forward" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
              <TouchableOpacity style={[styles.menuItem, { backgroundColor: theme === 'light' ? '#d1ceff' : colors.card }]} onPress={() => navigation.navigate('Terms')}>
                <Ionicons name="document-text-outline" size={24} color={colors.primary} />
                <Text style={[styles.menuItemText, { color: colors.textPrimary }]}>Terms & Conditions</Text>
                <Ionicons name="chevron-forward" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            {/* Support Section */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Support</Text>
              <TouchableOpacity style={[styles.menuItem, { backgroundColor: theme === 'light' ? '#d1ceff' : colors.card }]} onPress={() => navigation.navigate('FAQ')}>
                <Ionicons name="help-circle-outline" size={24} color={colors.primary} />
                <Text style={[styles.menuItemText, { color: colors.textPrimary }]}>FAQ</Text>
                <Ionicons name="chevron-forward" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
              <TouchableOpacity style={[styles.menuItem, { backgroundColor: theme === 'light' ? '#d1ceff' : colors.card }]} onPress={handleContactSupport}>
                <Ionicons name="mail-outline" size={24} color={colors.primary} />
                <Text style={[styles.menuItemText, { color: colors.textPrimary }]}>Contact Support</Text>
                <Ionicons name="chevron-forward" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.menuItem, { backgroundColor: theme === 'light' ? '#d1ceff' : colors.card }]} 
                onPress={() => Linking.openURL('https://docs.google.com/forms/d/e/1FAIpQLScS4GLdz8FPvZ5a7eGyJbFrGNaOnn1hSGracgCLNuNYGSQKAQ/viewform?usp=sharing')}
              >
                <Ionicons name="chatbubble-ellipses-outline" size={24} color={colors.primary} />
                <Text style={[styles.menuItemText, { color: colors.textPrimary }]}>Send Feedback</Text>
                <Ionicons name="chevron-forward" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            {/* About Section */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>About</Text>
              <View style={[styles.infoCard, { backgroundColor: theme === 'light' ? '#d1ceff' : colors.card }]}>
                <Text style={[styles.infoText, { color: colors.textPrimary }]}>
                  Twinle is your personal social media contact manager. Keep all your social media connections in one place and access them quickly.
                </Text>
                <Text style={[styles.versionText, { color: colors.textSecondary }]}>Version 1.0.0</Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>

      {renderClearDataModal()}
      {renderSuccessModal()}
    </View>
  );
} 