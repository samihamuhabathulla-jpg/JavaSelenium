import React, { useState, memo } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Modal, Alert, Linking } from 'react-native';
import { Ionicons, FontAwesome5, FontAwesome6, Entypo } from '@expo/vector-icons';
import { COLORS, LIGHT_COLORS, SOCIAL_PLATFORMS } from './constants';
import { useTheme } from '../context/ThemeContext';
import { getTextStyle, scaleDimension } from '../utils/textScaling';

const DetailedContactView = ({
  contact,
  isPinned,
  onClose,
  onRemoveContact,
  onTogglePin,
}) => {
  const [showEmailOptions, setShowEmailOptions] = useState(false);
  const { theme } = useTheme();
  const colors = theme === 'light' ? LIGHT_COLORS : COLORS;

  const handleCall = () => {
    try {
      Linking.openURL(`tel:${contact.phone}`);
    } catch (error) {
      console.error('Error making call:', error);
      Alert.alert('Error', 'Could not place the call');
    }
  };

  const handleEmailPress = () => {
    if (!contact.socialLinks?.email) {
      setShowEmailOptions(true);
    } else {
      Linking.openURL(`mailto:${contact.email}`).catch(err => {
        console.error('Failed to open email:', err);
        Alert.alert('Error', 'Could not open email client');
      });
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme === 'light' ? '#e6e4ff' : colors.background }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity 
          onPress={onClose}
          style={styles.closeButton}
          accessible={true}
          accessibilityLabel="Close detailed view"
          accessibilityRole="button"
        >
          <Ionicons name="close" size={24} color={colors.textSecondary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Contact Details</Text>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.profileSection}>
          <View style={[styles.initialContainer, { 
            width: 80,
            height: 80,
            borderRadius: 40,
            backgroundColor: colors.card,
          }]}>
            <Text style={[styles.initialText, {
              fontSize: 32,
              color: getProfileColor(contact.name),
            }]}>{getInitial(contact.name)}</Text>
          </View>
          <Text style={[styles.name, { color: colors.textPrimary }]}>{contact.name}</Text>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Contact Information</Text>
          {contact.phone ? (
            <TouchableOpacity 
              style={[styles.item, {
                backgroundColor: theme === 'light' ? '#d1ceff' : colors.card}]}
              onPress={handleCall}
              activeOpacity={0.7}
            >
              <Ionicons name="call-outline" size={24} color={colors.primary} />
              <Text style={[styles.text, { color: colors.textPrimary }]}>{contact.phone}</Text>
            </TouchableOpacity>
          ) : null}
          {contact.email ? (
            <TouchableOpacity 
              style={[styles.item, {  backgroundColor: theme === 'light' ? '#d1ceff' : colors.card}]}
              onPress={handleEmailPress}
            >
              <Ionicons name="mail-outline" size={24} color={colors.primary} />
              <Text style={[styles.text, { color: colors.textPrimary }]}>{contact.email}</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Social Reach</Text>
          
          {/* Connected Platforms */}
          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, { color: colors.textSecondary }]}>Connected Platforms</Text>
            <View style={styles.socialStats}>
              {Object.entries(SOCIAL_PLATFORMS).map(([platform, config]) => {
                const isAvailable = contact.socialLinks?.[platform];
                if (!isAvailable) return null;
                
                return (
                  <TouchableOpacity
                    key={platform}
                    style={styles.socialStatItem}
                    onPress={() => Linking.openURL(contact.socialLinks[platform])}
                    accessible={true}
                    accessibilityLabel={`Open ${platform} profile`}
                    accessibilityRole="button"
                  >
                    <View style={[styles.socialIconContainer, {
                      backgroundColor: config.color,
                    }]}>
                      {config.icon === 'square-x-twitter' || config.icon === 'threads' || config.icon === 'signal-messenger' || config.icon === 'discord' ? (
                        <FontAwesome6 
                          name={config.icon} 
                          size={20} 
                          color="#FFFFFF"
                          style={styles.platformIcon}
                        />
                      ) : config.icon === 'snapchat' ? (
                        <FontAwesome6 
                          name={config.icon} 
                          size={20} 
                          color="#FFFFFF"
                          style={styles.platformIcon}
                        />
                      ) : config.icon === 'email' ? (
                        <Entypo 
                          name={config.icon} 
                          size={20} 
                          color="#FFFFFF"
                          style={styles.platformIcon}
                        />
                      ) : (
                        <FontAwesome5 
                          name={config.icon} 
                          size={20} 
                          color="#FFFFFF"
                          style={styles.platformIcon}
                        />
                      )}
                    </View>
                    <Text style={[styles.socialStatText, { color: colors.textSecondary }]}>
                      {platform.charAt(0).toUpperCase() + platform.slice(1)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Not Connected Platforms */}
          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, { color: colors.textSecondary }]}>Available Platforms</Text>
            <View style={styles.socialStats}>
              {Object.entries(SOCIAL_PLATFORMS).map(([platform, config]) => {
                const isAvailable = contact.socialLinks?.[platform];
                if (isAvailable) return null;
                
                return (
                  <View
                    key={platform}
                    style={[styles.socialStatItem, styles.disabledPlatform]}
                    accessible={true}
                    accessibilityLabel={`${platform} not connected`}
                    accessibilityRole="text"
                  >
                    <View style={[styles.socialIconContainer, {
                      backgroundColor: colors.card,
                      borderWidth: 1,
                      borderColor: config.color + '80',
                      opacity: theme === 'light' ? 0.8 : 0.5,
                    }]}>
                      {config.icon === 'square-x-twitter' || config.icon === 'threads' || config.icon === 'signal-messenger' || config.icon === 'discord' ? (
                        <FontAwesome6 
                          name={config.icon} 
                          size={20} 
                          color={theme === 'light' ? config.color : colors.textSecondary}
                          style={styles.platformIcon}
                        />
                      ) : config.icon === 'snapchat' ? (
                        <FontAwesome6 
                          name={config.icon} 
                          size={20} 
                          color={theme === 'light' ? config.color : config.color}
                          style={styles.platformIcon}
                        />
                      ) : config.icon === 'email' ? (
                        <Entypo 
                          name={config.icon} 
                          size={20} 
                          color={theme === 'light' ? config.color : config.color}
                          style={styles.platformIcon}
                        />
                      ) : (
                        <FontAwesome5 
                          name={config.icon} 
                          size={20} 
                          color={theme === 'light' ? config.color : config.color}
                          style={styles.platformIcon}
                        />
                      )}
                    </View>
                    <Text style={[styles.socialStatText, { 
                      color: theme === 'light' ? colors.textPrimary : colors.textSecondary,
                      opacity: theme === 'light' ? 0.8 : 0.5,
                    }]}>
                      {platform.charAt(0).toUpperCase() + platform.slice(1)}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Actions</Text>
          <TouchableOpacity 
            onPress={() => onTogglePin(contact.id)}
            style={[styles.actionButton, { backgroundColor: theme === 'light' ? '#d1ceff' : colors.card}]}
          >
            <Ionicons 
              name={isPinned ? "heart" : "heart-outline"} 
              size={24} 
              color="#FF453A" 
            />
            <Text style={[styles.actionButtonText, { color: colors.textPrimary }]}>
              {isPinned ? "Unfavorite Contact" : "Favorite Contact"}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={() => {
              onRemoveContact(contact.id);
              onClose();
            }}
            style={[styles.actionButton, styles.deleteButton, { backgroundColor: colors.danger + '10' }]}
          >
            <Ionicons name="trash-outline" size={24} color={colors.danger} />
            <Text style={[styles.actionButtonText, styles.deleteButtonText, { color: colors.danger }]}>
              Remove Contact
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal
        visible={showEmailOptions}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowEmailOptions(false)}
      >
        <TouchableOpacity 
          style={[styles.modalOverlay, { backgroundColor: colors.modalBg }]}
          activeOpacity={1}
          onPress={() => setShowEmailOptions(false)}
        >
          <View style={[
            styles.modalContent,
            {
              backgroundColor: theme === 'light' ? '#e6e4ff' : colors.background,
              borderColor: theme === 'light' ? '#d1ceff' : colors.border,
              borderWidth: 1
            }
          ]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Email Options</Text>
              <TouchableOpacity 
                onPress={() => setShowEmailOptions(false)}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalOptions}>
              <TouchableOpacity 
                style={[styles.optionButton, { backgroundColor: colors.background }]}
                onPress={() => {
                  setShowEmailOptions(false);
                  Linking.openURL(`mailto:${contact.email}`).catch(err => {
                    console.error('Failed to open email:', err);
                    Alert.alert('Error', 'Could not open email client');
                  });
                }}
              >
                <View style={[styles.optionIconContainer, { backgroundColor: colors.card }]}>
                  <Ionicons name="mail" size={20} color={colors.primary} />
                </View>
                <Text style={[styles.optionText, { color: colors.textPrimary }]}>Send Email</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: scaleDimension(16),
    borderBottomWidth: 1,
  },
  closeButton: {
    padding: scaleDimension(8),
  },
  title: {
    ...getTextStyle('h3', '700'),
    textAlign: 'center',
    marginRight: scaleDimension(40),
  },
  content: {
    flex: 1,
    padding: scaleDimension(16),
  },
  profileSection: {
    alignItems: 'center',
    marginBottom: scaleDimension(24),
  },
  initialContainer: {
    width: scaleDimension(60),
    height: scaleDimension(60),
    borderRadius: scaleDimension(30),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: scaleDimension(12),
  },
  initialText: {
    ...getTextStyle('h2', '700'),
  },
  name: {
    ...getTextStyle('h2', '700'),
  },
  section: {
    marginBottom: scaleDimension(24),
  },
  sectionTitle: {
    ...getTextStyle('h4', '600'),
    marginBottom: scaleDimension(16),
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: scaleDimension(12),
    borderRadius: scaleDimension(12),
    marginBottom: scaleDimension(8),
  },
  text: {
    ...getTextStyle('bodyLarge'),
    marginLeft: scaleDimension(12),
  },
  subsection: {
    marginBottom: scaleDimension(20),
  },
  subsectionTitle: {
    ...getTextStyle('bodyLarge', '600'),
    marginBottom: scaleDimension(12),
  },
  socialStats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scaleDimension(12),
  },
  socialStatItem: {
    width: '30%',
    alignItems: 'center',
  },
  socialIconContainer: {
    width: scaleDimension(48),
    height: scaleDimension(48),
    borderRadius: scaleDimension(24),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: scaleDimension(8),
    overflow: 'visible',
  },
  socialStatText: {
    ...getTextStyle('caption'),
    textAlign: 'center',
  },
  platformIcon: {
    // Removed fixed width/height to prevent icon cropping
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    borderRadius: scaleDimension(16),
    padding: scaleDimension(20),
    width: '80%',
    maxWidth: scaleDimension(400),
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
  modalOptions: {
    gap: scaleDimension(12),
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: scaleDimension(16),
    borderRadius: scaleDimension(12),
    gap: scaleDimension(12),
  },
  optionIconContainer: {
    width: scaleDimension(40),
    height: scaleDimension(40),
    borderRadius: scaleDimension(20),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: scaleDimension(12),
  },
  optionText: {
    ...getTextStyle('bodyLarge', '500'),
    flex: 1,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: scaleDimension(16),
    borderRadius: scaleDimension(12),
    gap: scaleDimension(12),
    marginBottom: scaleDimension(8),
  },
  actionButtonText: {
    ...getTextStyle('bodyLarge', '500'),
  },
  deleteButton: {
    backgroundColor: 'rgba(255, 69, 58, 0.1)',
  },
  deleteButtonText: {
    color: '#FF453A',
  },
  disabledPlatform: {
    opacity: 1,
  },
});

// Helper functions
const getInitial = (name) => {
  return name ? name.charAt(0).toUpperCase() : '?';
};

const getProfileColor = (name) => {
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEEAD',
    '#D4A5A5', '#9B59B6', '#3498DB', '#E67E22', '#1ABC9C'
  ];
  const index = name ? name.charCodeAt(0) % colors.length : 0;
  return colors[index];
};

export default memo(DetailedContactView); 