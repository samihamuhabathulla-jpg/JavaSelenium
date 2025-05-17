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

const PRIVACY_POLICY = {
  title: 'Privacy Policy',
  content: `Last Updated: March 2024

Information We Collect
Twinle collects the following information:
• Contact information from your device's contact list
• Social media usernames and links that you manually add
• App usage data for improving the service
We do not collect or store any sensitive personal information.

How We Use Your Information
We use the collected information to:
• Display your contacts and their social media links
• Provide the core functionality of the app
• Improve the app's performance and user experience
• Send important updates about the app

Data Storage
All your data is stored locally on your device. We do not store any of your information on external servers. You can export your data or clear it at any time through the app settings.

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

export default function PrivacyPolicyScreen() {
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
          <Text style={[styles.headerTitle, { color: colors.textLight }]}>Privacy Policy</Text>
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
              {PRIVACY_POLICY.content}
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
