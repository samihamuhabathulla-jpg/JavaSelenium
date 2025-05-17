import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView, StatusBar, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, LIGHT_COLORS } from '../components/constants.js';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';
import { getTextStyle, scaleDimension } from '../utils/textScaling';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const FAQ_ITEMS = [
  {
    question: 'What is Twinle?',
    answer: 'Twinle is a smart contact management app that helps you organize and quickly access your contacts across different messaging and social platforms. It allows you to manage all your social connections in one place, with features like contact pinning, quick access to social apps, and smart linking.'
  },
  {
    question: 'How do I add contacts to Twinle?',
    answer: 'You can add contacts in three ways:\n\n1. From Device Contacts: Use the search feature to find and add contacts from your phone\n2. Manual Entry: Tap the + button to add contacts manually with name, phone, and email\n3. Social Integration: Add contacts through social media platforms'
  },
  {
    question: 'What are Tethered and Pinned contacts?',
    answer: 'Tethered contacts are your frequently used contacts that you\'ve added to the app. Pinned contacts (up to 5) are your most important contacts that appear at the top of your list for quick access. To pin a contact, tap the pin icon on their contact card.'
  },
  {
    question: 'How do I add social media links to contacts?',
    answer: '1. Open a contact\'s profile\n2. Tap on the social media icon you want to add\n3. Enter the username or phone number\n4. For WhatsApp, Telegram, and Signal, the app will automatically generate the correct link from the phone number'
  },
  {
    question: 'How does Quick Access work?',
    answer: 'Quick Access allows you to:\n\n1. Open any social app directly from a contact\'s profile\n2. Use app shortcuts to quickly launch social apps\n3. Start conversations with a single tap\n4. Choose between native apps or web versions'
  },
  {
    question: 'How do I manage my data?',
    answer: 'You can manage your data in Settings:\n\n1. Export Data: Creates a backup of all your contacts and social links\n2. Clear Data: Removes all your contacts and social media links (cannot be undone)\n3. App Preferences: Choose how to open different social apps'
  },
  {
    question: 'How do I use the app shortcuts?',
    answer: '1. Tap the apps icon in the top right\n2. Select any social app\n3. Choose to open the app or web version\n4. The app will open directly to the contact or home screen'
  },
  {
    question: 'How do I search for contacts?',
    answer: '1. Tap the search icon\n2. Enter the name, number, or social username\n3. Results will show matching contacts from your device and tethered list\n4. Tap a contact to view details or add to tethered list'
  },
  {
    question: 'What happens if I switch between apps?',
    answer: 'Twinle automatically saves your state when you switch to another app. When you return, your contacts, tethered list, and pinned contacts will be exactly as you left them.'
  },
  {
    question: 'How do I contact support?',
    answer: 'You can contact our support team by:\n\n1. Email: info.twinle@gmail.com\n2. Use the "Contact Support" option in Settings\n3. We typically respond within 24 hours'
  },
  {
    question: 'Is my data secure?',
    answer: 'Yes, your data is secure because:\n\n1. All data is stored locally on your device\n2. We don\'t collect or store your contacts on our servers\n3. You have full control over your data and can export or clear it anytime'
  },
  {
    question: 'How do I update contact information?',
    answer: '1. Find the contact in your tethered list\n2. Tap to expand their card\n3. Tap the edit icon next to the information you want to update\n4. Make your changes and save'
  }
];

export default function FAQScreen() {
  const navigation = useNavigation();
  const { theme } = useTheme();
  const colors = theme === 'light' ? LIGHT_COLORS : COLORS;
  const [expandedIndex, setExpandedIndex] = useState(null);
  const insets = useSafeAreaInsets();

  const handleBack = () => {
    navigation.goBack();
  };

  const toggleExpand = (index) => {
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme === 'light' ? '#e6e4ff' : colors.background }]}>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} backgroundColor={colors.primary} translucent={false} />
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={[styles.header, { 
          backgroundColor: colors.primary,
          borderBottomColor: theme === 'light' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'
        }]}>
          <TouchableOpacity 
            onPress={handleBack} 
            style={styles.backButton}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={22} color={colors.textLight} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.textLight }]}>FAQ</Text>
        </View>

        <ScrollView 
          style={styles.content}
          contentContainerStyle={{ paddingBottom: insets.bottom + scaleDimension(16) }}
        >
          {FAQ_ITEMS.map((item, index) => (
            <View key={index} style={[styles.faqItem, { backgroundColor: theme === 'light' ? '#d1ceff' : colors.card }]}>
              <TouchableOpacity 
                style={styles.questionContainer}
                onPress={() => toggleExpand(index)}
              >
                <Text style={[styles.question, { color: colors.textPrimary }]}>{item.question}</Text>
                <Ionicons 
                  name={expandedIndex === index ? 'chevron-up' : 'chevron-down'} 
                  size={24} 
                  color={colors.textSecondary} 
                />
              </TouchableOpacity>
              {expandedIndex === index && (
                <View style={[styles.answerContainer, { borderTopColor: colors.border }]}>
                  <Text style={[styles.answer, { color: colors.textSecondary }]}>{item.answer}</Text>
                </View>
              )}
            </View>
          ))}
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
    ...getTextStyle('h3', '600'),
  },
  content: {
    flex: 1,
    padding: scaleDimension(16),
  },
  faqItem: {
    borderRadius: scaleDimension(16),
    marginBottom: scaleDimension(16),
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: scaleDimension(2) },
    shadowOpacity: 0.1,
    shadowRadius: scaleDimension(8),
    elevation: 3,
  },
  questionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: scaleDimension(16),
  },
  question: {
    flex: 1,
    ...getTextStyle('bodyLarge', '600'),
    marginRight: scaleDimension(12),
  },
  answerContainer: {
    padding: scaleDimension(16),
    paddingTop: 0,
    borderTopWidth: 1,
  },
  answer: {
    ...getTextStyle('bodyMedium'),
    lineHeight: scaleDimension(20),
  },
});     