import React, { useState, useCallback, useMemo, memo } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet,Modal, Alert, Linking } from 'react-native';
import { Ionicons, FontAwesome5, MaterialIcons, FontAwesome6, Entypo } from '@expo/vector-icons';
import { COLORS, LIGHT_COLORS, SOCIAL_PLATFORMS } from './constants';
import DetailedContactView from './DetailedContactView';
import { getTextStyle, scaleDimension } from '../utils/textScaling';

/**
 * ContactCard component displays contact information with actions
 * @param {Object} props Component props
 * @returns {React.ReactElement} Rendered component
 */
const ContactCard = ({
  contact,
  isPinned,
  isExpanded,
  activeButton,
  onToggleExpand,
  onTogglePin,
  onRemove,
  onSocialButtonPress,
  onSocialLinkLongPress,
  onEditPhone,
  onEditEmail,
  showAddPhoneButton,
  theme = 'dark' // Add theme prop with default value 'dark'
}) => {
  // Get the appropriate color scheme based on theme
  const colors = theme === 'light' ? LIGHT_COLORS : COLORS;

  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showEmailOptions, setShowEmailOptions] = useState(false);
  const [showDetailedView, setShowDetailedView] = useState(false);

  // Custom hook for social media handling
   
  // Get the first letter of the contact's name - memoized
  const getInitial = useCallback((name) => {
    return name ? name.charAt(0).toUpperCase() : '?';
  }, []);

  // Generate a deterministic color for the profile icon - memoized
  const getProfileColor = useCallback((name) => {
    const colors = [
      '#FF4B4B', '#2ECDC4', '#35A7D1', '#86BE94', '#FFE89D',
      '#D49595', '#8B49B6', '#2988DB', '#E67E22', '#1ABC9C'
    ];
    const index = name ? name.charCodeAt(0) % colors.length : 0;
    return colors[index];
  }, []);

  // Event handlers - memoized with useCallback to prevent unnecessary re-renders
  const handleMoreOptions = useCallback(() => {
    setShowMoreOptions(true);
  }, []);

  const handleOptionPress = useCallback((option) => {
    setShowMoreOptions(false);
    switch (option) {
      case 'pin':
        onTogglePin(contact.id);
        break;
      case 'remove':
        setShowDeleteModal(true);
        break;
    }
  }, [contact.id, onTogglePin]);

  const handleDelete = useCallback(() => {
    setShowDeleteModal(false);
    onRemove(contact.id);
    onToggleExpand(contact.id);
  }, [contact.id, onRemove, onToggleExpand]);

  const handleCall = useCallback(() => {
    try {
      Linking.openURL(`tel:${contact.phone}`);
      onToggleExpand(contact.id);
    } catch (error) {
      console.error('Error making call:', error);
      Alert.alert('Error', 'Could not place the call');
    }
  }, [contact.phone, onToggleExpand]);

  // Social media handlers moved to custom hook
  
  

  const handleEmailPress = useCallback(() => {
    if (!contact.socialLinks?.email) {
      setShowEmailOptions(true);
    } else {
      Linking.openURL(`mailto:${contact.email}`).then(() => {
        onToggleExpand(contact.id);
      }).catch(err => {
        console.error('Failed to open email:', err);
        Alert.alert('Error', 'Could not open email client');
      });
    }
  }, [contact.email, contact.socialLinks?.email, onToggleExpand]);

  const handleAddEmailToSocial = useCallback(() => {
    setShowEmailOptions(false);
    if (contact.email) {
      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(contact.email.trim())) {
        // Show custom alert for invalid email
        setCustomAlert({
          visible: true,
          title: "Invalid Email",
          message: "Please enter a valid email address (e.g., name@example.com)",
          buttons: [
            {
              text: "OK",
              onPress: () => setCustomAlert(prev => ({ ...prev, visible: false }))
            }
          ]
        });
        return;
      }

      // Create a mailto link directly
      const mailtoLink = `mailto:${contact.email}`;
      
      // Update the contact's social links directly
      const updatedContact = {
        ...contact,
        socialLinks: {
          ...contact.socialLinks,
          email: mailtoLink
        }
      };
      
      // Call the social button press handler with the updated contact
      onSocialButtonPress('email', updatedContact, false);
      onToggleExpand(contact.id);
    }
  }, [contact, onSocialButtonPress, setCustomAlert, onToggleExpand]);

  const handleDetailedView = useCallback(() => {
    setShowDetailedView(true);
  }, []);

  // Add custom alert state
  const [customAlert, setCustomAlert] = useState({
    visible: false,
    title: '',
    message: '',
    buttons: []
  });

  // Memoized modal components to prevent unnecessary re-renders
  const renderOptionsModal = useMemo(() => (
    <Modal
      visible={showMoreOptions}
      transparent={true}
      animationType="fade"
      onRequestClose={() => setShowMoreOptions(false)}
    >
      <TouchableOpacity 
        style={[styles.modalOverlay, { backgroundColor: theme === 'light' ? 'rgba(0, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.7)' }]}
        activeOpacity={1}
        onPress={() => setShowMoreOptions(false)}
      >
        <View style={[styles.modalContent, { 
          backgroundColor: theme === 'light' ? '#e6e4ff' : colors.card,
          borderColor: theme === 'light' ? 'rgba(255, 255, 255, 0.1)' : colors.border
        }]}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: theme === 'light' ? '#000000' : colors.textPrimary }]}>Contact Options</Text>
            <TouchableOpacity 
              onPress={() => setShowMoreOptions(false)}
              style={[styles.closeButton, {
                backgroundColor: theme === 'light' ? '#d1ceff' : colors.background + '80'
              }]}
            >
              <Ionicons name="close" size={24} color={theme === 'light' ? '#666666' : colors.textSecondary} />
            </TouchableOpacity>
          </View>
          
          <View style={styles.modalOptions}>
            <TouchableOpacity 
              style={[styles.optionButton, { 
                backgroundColor: theme === 'light' ? '#d1ceff' : colors.background + '80',
                borderColor: theme === 'light' ? 'rgba(255, 255, 255, 0.1)' : 'transparent'
              }]}
              onPress={() => handleOptionPress('pin')}
            >
              <View style={[
                styles.optionIconContainer,
                { backgroundColor: theme === 'light' ? '#e6e4ff' : colors.background },
                isPinned && {
                  backgroundColor: colors.primary + '10',
                  borderWidth: 1,
                  borderColor: colors.primary + '50',
                }
              ]}>
                <Ionicons 
                  name={isPinned ? "heart" : "heart-outline"} 
                  size={24} 
                  color={isPinned ? "#FF453A" : theme === 'light' ? '#666666' : colors.textSecondary} 
                />
              </View>
              <Text style={[styles.optionText, { color: theme === 'light' ? '#000000' : colors.textPrimary }]}>
                {isPinned ? 'Unfavorite Contact' : 'Favorite Contact'}
              </Text>
              <Ionicons name="chevron-forward" size={20} color={theme === 'light' ? '#666666' : colors.textSecondary} />
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.optionButton, styles.deleteOption, { 
                backgroundColor: theme === 'light' ? '#d1ceff' : colors.background + '80',
                borderColor: theme === 'light' ? '#d1ceff' : 'transparent'
              }]}
              onPress={() => handleOptionPress('remove')}
            >
              <View style={[styles.optionIconContainer, { backgroundColor: theme === 'light' ? '#FFFFFF' : colors.background }]}>
                <MaterialIcons name="delete-outline" size={24} color={colors.danger} />
              </View>
              <Text style={[styles.optionText, styles.deleteText]}>Remove Contact</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.danger} />
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    </Modal>
  ), [isPinned, handleOptionPress, showMoreOptions, setShowMoreOptions, theme, colors]);

  const renderDeleteModal = useMemo(() => (
    <Modal
      visible={showDeleteModal}
      transparent={true}
      animationType="fade"
      onRequestClose={() => setShowDeleteModal(false)}
    >
      <View style={[styles.modalOverlay, { backgroundColor: theme === 'light' ? 'rgba(0, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.7)' }]}>
        <View style={[styles.deleteModalContent, { 
          backgroundColor: theme === 'light' ? '#e6e4ff' : colors.card,
          borderColor: theme === 'light' ? '#d1ceff' : colors.border
        }]}>
          <View style={[styles.deleteModalIcon, { 
            backgroundColor: theme === 'light' ? '#e6e4ff' : colors.warning + '15',
            borderColor: theme === 'light' ? '#d1ceff' : colors.warning + '25',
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
            <Ionicons name="trash-outline" size={48} color={theme === 'light' ? colors.warning : colors.warning} />
          </View>
          <Text style={[styles.deleteModalTitle, { color: theme === 'light' ? '#000000' : colors.textPrimary }]}>Remove Contact</Text>
          <Text style={[styles.deleteModalText, { color: theme === 'light' ? '#666666' : colors.textSecondary }]}>
            Are you sure you want to remove {contact.name} from your contacts?
          </Text>
          <View style={[styles.deleteModalButtons, {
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
            <TouchableOpacity 
              style={[styles.deleteModalButton, styles.cancelButton, { 
                backgroundColor: theme === 'light' ? '#F5F5F7' : colors.background,
                borderColor: theme === 'light' ? '#E5E5EA' : colors.border
              }]}
              onPress={() => setShowDeleteModal(false)}
            >
              <Text style={[styles.cancelButtonText, { color: theme === 'light' ? '#000000' : colors.textPrimary }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.deleteModalButton, styles.deleteButton]}
              onPress={handleDelete}
            >
              <Text style={styles.deleteButtonText}>Remove</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  ), [showDeleteModal, setShowDeleteModal, handleDelete, contact.name, theme, colors]);

  return (
    <View style={[
      styles.contactCard,
      { 
        backgroundColor: theme === 'light' ? '#e6e4ff' : colors.card,
        borderColor: theme === 'light' ? 'rgba(255, 255, 255, 0.1)' : colors.border
      }
    ]}>
      <TouchableOpacity 
        onPress={() => onToggleExpand(contact.id)}
        style={[styles.contactCardHeader, {
          backgroundColor: theme === 'light' ? '#d1ceff' : colors.card,
          borderRadius: scaleDimension(12),
          padding: scaleDimension(2),
        }]}
      >
        <View style={[styles.contactInitial, { 
          borderColor: theme === 'light' ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.3)',
          backgroundColor: theme === 'light' ? 'rgba(240, 240, 240, 0.95)' : 'transparent',
        }]}>
          <View style={[styles.initialGradient, {
            backgroundColor: theme === 'light' ? 'rgba(0, 0, 0, 0.02)' : 'rgba(255, 255, 255, 0.05)',
          }]} />
          <View style={[styles.initialGlow, {
            backgroundColor: theme === 'light' ? 'rgba(0, 0, 0, 0.03)' : 'rgba(255, 255, 255, 0.1)',
          }]} />
          <View style={[styles.initialInnerGlow, {
            backgroundColor: theme === 'light' ? 'rgba(0, 0, 0, 0.02)' : 'rgba(255, 255, 255, 0.08)',
          }]} />
          <Text style={[styles.initialText, {
            color: theme === 'light' ? getProfileColor(contact.name) + 'FF' : getProfileColor(contact.name),
            textShadowColor: theme === 'light' ? 'rgba(0, 0, 0, 0.35)' : 'rgba(0, 0, 0, 0.2)',
            textShadowOffset: { width: 0, height: 1.5 },
            textShadowRadius: 6,
            fontWeight: '900',
            fontSize: scaleDimension(24),
            letterSpacing: 0.5,
          }]}>{getInitial(contact.name)}</Text>
        </View>
        <View style={styles.contactCardInfo}>
          <View style={styles.nameRow}>
            <Text 
              style={[
                styles.contactCardName, 
                { 
                  color: theme === 'light' ? '#000000' : colors.textPrimary,
                  fontSize: isExpanded ? scaleDimension(18) : scaleDimension(16),
                  fontWeight: isExpanded ? '600' : '500'
                }
              ]}
              numberOfLines={isExpanded ? undefined : 1}
              ellipsizeMode={isExpanded ? undefined : "tail"}
            >
              {contact.name}
            </Text>
            <View style={styles.headerButtons}>
              <View style={styles.leftButtons}>
                {isPinned && (
                  <View style={[styles.heartContainer, { backgroundColor: '#FF453A10' }]}>
                    <Ionicons name="heart" size={scaleDimension(16)} color="#FF453A" style={styles.heartIcon} />
                  </View>
                )}
                <TouchableOpacity 
                  onPress={handleDetailedView}
                  style={[styles.tButton, { 
                    backgroundColor: theme === 'light' ? 'rgba(0, 0, 0, 0.05)' : colors.background + '80',
                    borderColor: theme === 'light' ? 'rgba(0, 0, 0, 0.1)' : colors.border,
                    borderWidth: 1,
                  }]}
                  accessible={true}
                  accessibilityLabel="Open detailed view"
                  accessibilityRole="button"
                >
                  <Ionicons name="information-circle" size={scaleDimension(22)} color={colors.primary} />
                </TouchableOpacity>
              </View>
              <TouchableOpacity 
                onPress={handleMoreOptions}
                style={[styles.moreButtonContainer, { 
                  backgroundColor: theme === 'light' ? 'rgba(0, 0, 0, 0.05)' : colors.background + '80',
                  borderColor: theme === 'light' ? 'rgba(0, 0, 0, 0.1)' : colors.border
                }]}
                accessible={true}
                accessibilityLabel="More options"
                accessibilityRole="button"
              >
                <Ionicons name="ellipsis-vertical" size={scaleDimension(20)} color={theme === 'light' ? '#666666' : colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>
          {Object.entries(contact.socialLinks || {}).filter(([_, value]) => value).length > 0 && (
            <View style={styles.reachabilityContainer}>
              <View style={styles.platformIconsContainer}>
                {Object.entries(SOCIAL_PLATFORMS).map(([platform, config]) => {
                  const isAvailable = contact.socialLinks?.[platform];
                  if (!isAvailable) return null;
                  const isXOrThreads = config.icon === 'square-x-twitter' || config.icon === 'threads';
                  const isWhatsApp = config.icon === 'whatsapp';
                  const isSnapchat = config.icon === 'snapchat';
                  // Small circle style
                  const circleStyle = {
                    borderRadius: scaleDimension(9),
                    width: scaleDimension(18),
                    height: scaleDimension(18),
                    alignItems: 'center',
                    justifyContent: 'center',
                  };
                  return (
                    <View key={platform} style={styles.platformIconWrapper}>
                      {isXOrThreads ? (
                        <View style={{ ...circleStyle, backgroundColor: '#FFFFFF' }}>
                          <FontAwesome6 
                            name={config.icon} 
                            size={scaleDimension(12)} 
                            color={config.color}
                            style={styles.platformIcon}
                          />
                        </View>
                      ) : isWhatsApp && theme === 'light' ? (
                        <View style={{ ...circleStyle, backgroundColor: '#25D366' }}>
                          <FontAwesome5 
                            name={config.icon} 
                            size={scaleDimension(12)} 
                            color={'#fff'}
                            style={styles.platformIcon}
                          />
                        </View>
                      ) : isSnapchat && theme === 'light' ? (
                        <View style={{ ...circleStyle, backgroundColor: '#F6BE00' }}>
                          <FontAwesome6 
                            name={config.icon} 
                            size={scaleDimension(12)} 
                            color={'#000'}
                            style={styles.platformIcon}
                          />
                        </View>
                      ) : config.icon === 'signal-messenger' || config.icon === 'discord' ? (
                        <FontAwesome6 
                          name={config.icon} 
                          size={scaleDimension(14)} 
                          color={config.color}
                          style={styles.platformIcon}
                        />
                      ) : config.icon === 'snapchat' ? (
                        <FontAwesome6 
                          name={config.icon} 
                          size={scaleDimension(14)} 
                          color={config.color}
                          style={styles.platformIcon}
                        />
                      ) : config.icon === 'email' ? (
                        <Entypo 
                          name={config.icon} 
                          size={scaleDimension(14)} 
                          color={config.color}
                          style={styles.platformIcon}
                        />
                      ) : (
                        <FontAwesome5 
                          name={config.icon} 
                          size={scaleDimension(14)} 
                          color={config.color}
                          style={styles.platformIcon}
                        />
                      )}
                    </View>
                  );
                })}
              </View>
            </View>
          )}
          {contact.phone ? (
            <View style={{display: 'none'}}></View>
          ) : showAddPhoneButton && (
            <TouchableOpacity 
              style={[styles.addPhoneButton, { 
                borderColor: theme === 'light' ? '#E5E5EA' : colors.border,
                backgroundColor: theme === 'light' ? '#F5F5F7' : colors.background
              }]}
              onPress={() => onEditPhone(contact)}
            >
              <Ionicons name="add-circle-outline" size={scaleDimension(16)} color={colors.primary} />
              <Text style={[styles.addPhoneText, { color: colors.textPrimary }]}>Add Phone Number</Text>
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>

      {isExpanded && (
        <View style={[styles.expandedContent, { 
          backgroundColor: theme === 'light' ? '#d1ceff' : colors.card,
          borderTopColor: theme === 'light' ? 'rgba(255, 255, 255, 0.1)' : colors.border,
          borderTopWidth: 1,
          marginTop: scaleDimension(4),
          paddingTop: scaleDimension(4),
          borderRadius: scaleDimension(12),
          padding: scaleDimension(8),
        }]}>
          {contact.email && (
            <TouchableOpacity 
              style={[styles.emailContainer, { 
                backgroundColor: theme === 'light' ? '#e6e4ff' : colors.background + '80',
                borderColor: theme === 'light' ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                borderWidth: 1,
                borderRadius: scaleDimension(8),
              }]}
              onPress={handleEmailPress}
            >
              <Ionicons name="mail-outline" size={scaleDimension(20)} color={colors.primary} />
              <Text 
                style={[styles.emailText, { color: colors.textPrimary }]}
                numberOfLines={1}
                ellipsizeMode="middle"
              >
                {contact.email}
              </Text>
              {!contact.socialLinks?.email && (
                <TouchableOpacity 
                  style={styles.addToSocialButton}
                  onPress={handleAddEmailToSocial}
                >
                  <Ionicons name="add-circle-outline" size={scaleDimension(20)} color={colors.primary} />
                </TouchableOpacity>
              )}
              {contact.id.startsWith('manual_') && (
                <TouchableOpacity 
                  style={[styles.editButton, { backgroundColor: theme === 'light' ? 'rgba(0, 0, 0, 0.05)' : colors.background + '80' }]}
                  onPress={(e) => {
                    e.stopPropagation();
                    onEditEmail(contact);
                  }}
                >
                  <Ionicons name="create-outline" size={scaleDimension(16)} color={colors.primary} />
                </TouchableOpacity>
              )}
            </TouchableOpacity>
          )}
          <TouchableOpacity 
            style={[styles.phoneContainer, { 
              backgroundColor: theme === 'light' ? '#e6e4ff' : colors.background + '80',
              borderColor: theme === 'light' ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
              borderWidth: 1,
              borderRadius: scaleDimension(8),
            }]} 
            onPress={handleCall}
            activeOpacity={0.7}
          >
            <Ionicons name="call-outline" size={scaleDimension(20)} color={colors.primary} />
            <Text style={[styles.phoneNumber, { color: colors.textPrimary }]}>{contact.phone}</Text>
            {contact.id.startsWith('manual_') && (
              <TouchableOpacity 
                style={[styles.editButton, { backgroundColor: theme === 'light' ? 'rgba(0, 0, 0, 0.05)' : colors.background + '80' }]}
                onPress={(e) => {
                  e.stopPropagation();
                  onEditPhone(contact);
                }}
              >
                <Ionicons name="create-outline" size={scaleDimension(16)} color={colors.primary} />
              </TouchableOpacity>
            )}
          </TouchableOpacity>

          <View style={[styles.socialButtonsContainer, { 
            backgroundColor: theme === 'light' ? '#e6e4ff' : colors.background,
            borderColor: theme === 'light' ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
            borderWidth: 1,
            borderRadius: scaleDimension(8),
            paddingVertical: scaleDimension(6),
          }]}>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.socialIconsContainer}
            >
              {Object.entries(SOCIAL_PLATFORMS).map(([platform, config]) => {
                const hasLink = contact.socialLinks?.[platform];
                return (
                  <View key={platform} style={styles.socialButtonWrapper}>
                    <TouchableOpacity
                      style={[
                        styles.socialIcon,
                        { 
                          backgroundColor: hasLink ? config.color : theme === 'light' ? config.color + '20' : config.color + '30',
                          opacity: hasLink ? 1 : theme === 'light' ? 0.8 : 0.8,
                          borderWidth: hasLink ? 0 : 1,
                          borderColor: hasLink ? 'transparent' : config.color + '50',
                        },
                        activeButton === platform && styles.activeSocialButton,
                      ]}
                      onPress={() => onSocialButtonPress(platform, contact)}
                      onLongPress={() => 
                        hasLink && 
                        onSocialLinkLongPress(contact, platform)
                      }
                      delayLongPress={500}
                    >
                      {config.icon === 'square-x-twitter' || config.icon === 'threads' || config.icon === 'signal-messenger' || config.icon === 'discord' ? (
                        <FontAwesome6 
                          name={config.icon} 
                          size={scaleDimension(18)} 
                          color={hasLink ? "white" : theme === 'light' ? config.color : 'white'} 
                        />
                      ) : config.icon === 'snapchat'? (
                        <FontAwesome6 
                          name={config.icon} 
                          size={scaleDimension(18)} 
                          color={hasLink ? "black" : theme === 'light' ? config.lightColor : config.color} 
                        />
                      ) : config.icon === 'email' ? (
                        <Entypo 
                          name={config.icon} 
                          size={scaleDimension(18)} 
                          color={hasLink ? "white" : theme === 'light' ? config.color : config.color} 
                        />
                      ) : (
                        <FontAwesome5 
                          name={config.icon} 
                          size={scaleDimension(18)} 
                          color={hasLink ? "white" : theme === 'light' ? config.color : config.color} 
                        />
                      )}
                    </TouchableOpacity>
                    <Text style={[styles.socialButtonLabel, { 
                      color: theme === 'light' ? '#666666' : colors.textSecondary,
                      opacity: hasLink ? 1 : 0.7
                    }]}>
                      {platform === 'whatsapp' ? 'WhatsApp' :
                       platform === 'telegram' ? 'Telegram' :
                       platform === 'signal' ? 'Signal' :
                       platform === 'instagram' ? 'Instagram' :
                       platform === 'facebook' ? 'Facebook' :
                       platform === 'messenger' ? 'Messenger' :
                       platform === 'linkedin' ? 'LinkedIn' :
                       platform === 'twitter' ? 'X' :
                       platform === 'threads' ? 'Threads' :
                       platform === 'snapchat' ? 'Snapchat' :
                       platform === 'email' ? 'Email' :
                       platform === 'discord' ? 'Discord' :
                       platform.charAt(0).toUpperCase() + platform.slice(1)}
                    </Text>
                  </View>
                );
              })}
            </ScrollView>
          </View>
        </View>
      )}
      {showMoreOptions && renderOptionsModal}
      {showDeleteModal && renderDeleteModal}

      {/* Email Options Modal */}
      <Modal
        visible={showEmailOptions}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowEmailOptions(false)}
      >
        <TouchableOpacity 
          style={[styles.modalOverlay, { backgroundColor: theme === 'light' ? 'rgba(0, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.7)' }]}
          activeOpacity={1}
          onPress={() => setShowEmailOptions(false)}
        >
          <View style={[styles.modalContent, { 
            backgroundColor: theme === 'light' ? '#e6e4ff' : colors.card,
            borderColor: theme === 'light' ? '#d1ceff' : colors.border
          }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme === 'light' ? '#000000' : colors.textPrimary }]}>Email Options</Text>
              <TouchableOpacity 
                onPress={() => setShowEmailOptions(false)}
                style={[styles.closeButton, { 
                  backgroundColor: theme === 'light' ? '#e6e4ff' : colors.background + '80'
                }]}
              >
                <Ionicons name="close" size={24} color={theme === 'light' ? '#666666' : colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalOptions}>
              {!contact.socialLinks?.email && (
                <TouchableOpacity 
                  style={[styles.optionButton, { 
                    backgroundColor: theme === 'light' ? '#e6e4ff' : colors.background + '80',
                    borderColor: theme === 'light' ? '#d1ceff' : 'transparent'
                  }]}
                  onPress={handleAddEmailToSocial}
                >
                  <View style={[styles.optionIconContainer, { 
                    backgroundColor: theme === 'light' ? '#e6e4ff' : colors.background,
                    borderColor: theme === 'light' ? '#d1ceff' : colors.border
                  }]}>
                    <Entypo name="email" size={scaleDimension(20)} color={colors.primary} />
                  </View>
                  <Text style={[styles.optionText, { color: theme === 'light' ? '#000000' : colors.textPrimary }]}>Add to Social Links</Text>
                  <Ionicons name="chevron-forward" size={scaleDimension(20)} color={theme === 'light' ? '#666666' : colors.textSecondary} />
                </TouchableOpacity>
              )}
              <TouchableOpacity 
                style={[styles.optionButton, { 
                  backgroundColor: theme === 'light' ? '#e6e4ff' : colors.background + '80',
                  borderColor: theme === 'light' ? '#d1ceff' : 'transparent'
                }]}
                onPress={() => {
                  setShowEmailOptions(false);
                  Linking.openURL(`mailto:${contact.email}`).catch(err => {
                    console.error('Failed to open email:', err);
                    Alert.alert('Error', 'Could not open email client');
                  });
                }}
              >
                <View style={[styles.optionIconContainer, { 
                  backgroundColor: theme === 'light' ? '#e6e4ff' : colors.background,
                  borderColor: theme === 'light' ? '#d1ceff' : colors.border
                }]}>
                  <Ionicons name="mail" size={scaleDimension(20)} color={colors.primary} />
                </View>
                <Text style={[styles.optionText, { color: theme === 'light' ? '#000000' : colors.textPrimary }]}>Send Email</Text>
                <Ionicons name="chevron-forward" size={scaleDimension(20)} color={theme === 'light' ? '#666666' : colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Detailed View Modal */}
      <Modal
        visible={showDetailedView}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setShowDetailedView(false)}
      >
        <DetailedContactView
          contact={contact}
          isPinned={isPinned}
          onTogglePin={onTogglePin}
          onEditPhone={onEditPhone}
          onEditEmail={onEditEmail}
          onSocialButtonPress={onSocialButtonPress}
          onSocialLinkLongPress={onSocialLinkLongPress}
          onClose={() => setShowDetailedView(false)}
          onRemoveContact={onRemove}
        />
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  contactCard: {
    backgroundColor: COLORS.card,
    borderRadius: scaleDimension(16),
    padding: scaleDimension(16),
    marginBottom: scaleDimension(12),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: scaleDimension(8),
    elevation: 2,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  contactCardHeader: {
    flexDirection: 'row',
    marginBottom: scaleDimension(4),
    alignItems: 'center',
    padding: scaleDimension(2),
    width: '100%',
  },
  contactCardInfo: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: scaleDimension(2),
    width: '100%',
    overflow: 'hidden',
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: scaleDimension(4),
    width: '100%',
    overflow: 'hidden',
  },
  contactCardName: {
    ...getTextStyle('bodyLarge', '600'),
    marginBottom: scaleDimension(4),
    flex: 1,
    marginRight: scaleDimension(8),
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scaleDimension(8),
    minWidth: scaleDimension(120),
    justifyContent: 'flex-end',
  },
  leftButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scaleDimension(4),
  },
  heartContainer: {
    width: scaleDimension(24),
    height: scaleDimension(24),
    borderRadius: scaleDimension(12),
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartIcon: {
    marginLeft: scaleDimension(1),
  },
  tButton: {
    width: scaleDimension(36),
    height: scaleDimension(36),
    borderRadius: scaleDimension(18),
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreButtonContainer: {
    width: scaleDimension(32),
    height: scaleDimension(32),
    borderRadius: scaleDimension(16),
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  contactInitial: {
    width: scaleDimension(44),
    height: scaleDimension(44),
    borderRadius: scaleDimension(22),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: scaleDimension(12),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: scaleDimension(6),
    elevation: 2,
    borderWidth: 1,
    backgroundColor: 'transparent',
    overflow: 'hidden',
  },
  initialText: {
    ...getTextStyle('h3', '700'),
    letterSpacing: 0.5,
  },
  initialGlow: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: scaleDimension(24),
    top: 0,
    left: 0,
    transform: [{ scale: 1.2 }],
  },
  initialGradient: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 24,
    top: 0,
    left: 0,
    transform: [{ scale: 1.5 }],
  },
  initialInnerGlow: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 24,
    top: 0,
    left: 0,
    transform: [{ scale: 0.8 }],
  },
  expandedContent: {
    marginTop: 4,
    paddingTop: 4,
    borderTopWidth: 1,
    width: '100%',
    padding: 8,
  },
  phoneRowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  phoneContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    width: '100%',
  },
  phoneText: {
    ...getTextStyle('bodyMedium'),
    flex: 1,
  },
  editButton: {
    marginLeft: 6,
    padding: 3,
    borderRadius: 5,
  },
  phoneNumber: {
    ...getTextStyle('bodyLarge', '500'),
    flex: 1,
  },
  socialButtonsContainer: {
    marginTop: scaleDimension(6),
    padding: scaleDimension(6),
    borderRadius: scaleDimension(8),
    width: '100%',
  },
  socialIconsContainer: {
    gap: scaleDimension(6),
  },
  socialIcon: {
    width: scaleDimension(32),
    height: scaleDimension(32),
    borderRadius: scaleDimension(16),
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeSocialButton: {
    backgroundColor: COLORS.primary + '10',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  deleteModalContent: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 24,
    width: '85%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 5,
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -170 }, { translateY: -150 }],
  },
  deleteModalIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.warning + '15',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  deleteModalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8,
    textAlign: 'center',
  },
  deleteModalText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  deleteModalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    gap: 12,
  },
  deleteModalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  deleteButton: {
    backgroundColor: COLORS.warning,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textLight,
  },
  modalContent: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '80%',
    borderWidth: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    ...getTextStyle('h3', '700'),
  },
  closeButton: {
    padding: 8,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalOptions: {
    gap: 12,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 12,
    borderWidth: 1,
  },
  optionIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  optionText: {
    ...getTextStyle('bodyLarge', '500'),
    flex: 1,
  },
  deleteOption: {
    backgroundColor: COLORS.danger + '10',
  },
  deleteText: {
    color: COLORS.danger,
  },
  addPhoneButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 4,
    alignSelf: 'flex-start',
  },
  addPhoneText: {
    ...getTextStyle('bodyMedium', '500'),
    marginLeft: 4,
  },
  emailContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 12,
    marginBottom: 10,
    width: '100%',
    gap: 8,
  },
  emailText: {
    ...getTextStyle('bodyLarge'),
    flex: 1,
    marginLeft: 6,
    marginRight: 6,
  },
  addToSocialButton: {
    padding: 4,
    marginLeft: 'auto',
  },
  editButton: {
    padding: 4,
    borderRadius: 6,
    marginLeft: 4,
  },
  reachabilityContainer: {
    marginTop: scaleDimension(4),
    marginBottom: scaleDimension(8),
  },
  platformIconsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scaleDimension(8),
    alignItems: 'center',
  },
  platformIconWrapper: {
    width: scaleDimension(24),
    height: scaleDimension(24),
    borderRadius: scaleDimension(12),
    alignItems: 'center',
    justifyContent: 'center',
  },
  platformIcon: {
    opacity: 1,
  },
  platformIconUnavailable: {
    opacity: 0.3,
  },
  socialButtonWrapper: {
    alignItems: 'center',
    marginRight: 8,
  },
  socialButtonLabel: {
    ...getTextStyle('caption', '500'),
    marginTop: scaleDimension(2),
    textAlign: 'center',
  },
});

// Memoize the component to prevent unnecessary re-renders
export default memo(ContactCard);