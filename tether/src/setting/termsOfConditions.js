import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Platform,
  Dimensions,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, LIGHT_COLORS } from '../components/constants.js';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';
import { getTextStyle, scaleDimension } from '../utils/textScaling';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const TERMS_OF_CONDITIONS = {
  title: 'Terms & Conditions',
  content: `Last Updated: March 2024

Acceptance of Terms
By accessing and using Twinle, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use the app.

Description of Service
Twinle is a social media contact management application that allows users to:
• Store and manage social media contacts
• Link multiple social media profiles
• Share contact information with other users
• Export and backup contact data

User Responsibilities
As a user of Twinle, you agree to:
• Provide accurate and complete information
• Maintain the security of your device
• Use the app in compliance with all applicable laws
• Respect the privacy of other users
• Not misuse or abuse the service

Data Management
• You are responsible for maintaining your contact data
• Regular backups are recommended
• Data export is available through the app settings
• You can clear all data at any time

Third-Party Services
Twinle integrates with various social media platforms. When you use these integrations:
• You are redirected to the respective platform's app or website
• We do not store any login credentials
• Each platform's privacy policy applies to their services

Your Rights
You have the right to:
• Access your data through the export feature
• Delete all your data using the clear data option
• Opt out of any data collection
• Contact us at info.twinle@gmail.com for any privacy concerns

Updates to This Policy
We may update this privacy policy from time to time. We will notify you of any changes through the app or via email.

Contact Us
If you have any questions about this privacy policy, please contact us at:
Email: info.twinle@gmail.com`
};

export default function TermsOfConditionsScreen() {
  const navigation = useNavigation();
  const { theme } = useTheme();
  const colors = theme === 'light' ? LIGHT_COLORS : COLORS;
  const { height } = Dimensions.get('window');
  const insets = useSafeAreaInsets();

  React.useEffect(() => {
    navigation.setOptions({
      gestureEnabled: false,
      gestureDirection: 'horizontal',
    });
  }, [navigation]);

  const handleBack = () => {
    navigation.goBack();
  };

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
          <Text style={[styles.headerTitle, { color: colors.textLight }]}>Terms & Conditions</Text>
        </View>

        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + scaleDimension(16) }]}
          showsVerticalScrollIndicator={true}
          bounces={true}
        >
          <View
            style={[
              styles.section,
              { backgroundColor: theme === 'light' ? '#d1ceff' : colors.card },
            ]}
          >
            <Text style={[styles.sectionContent, { color: colors.textSecondary }]}>
              {TERMS_OF_CONDITIONS.content}
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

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
    ...getTextStyle('h4', '600'),
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: scaleDimension(12),
  },
  section: {
    borderRadius: scaleDimension(16),
    padding: scaleDimension(16),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: scaleDimension(2) },
    shadowOpacity: 0.1,
    shadowRadius: scaleDimension(8),
    elevation: 3,
  },
  sectionContent: {
    ...getTextStyle('bodyMedium'),
    lineHeight: scaleDimension(20),
  },
});
