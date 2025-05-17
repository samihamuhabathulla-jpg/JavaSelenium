import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, Linking,StatusBar,ActivityIndicator, Alert, Modal, ActionSheetIOS, Platform,SafeAreaView } from 'react-native';
import * as Contacts from 'expo-contacts';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import CountryPickerModal from '../../components/CountryPickerModal';
import { COLORS, SOCIAL_PLATFORMS, LIGHT_COLORS } from '../../components/constants';
import {validateSocialLink, syncContactState } from '../../utils/helpers';
import Header from '../../components/Header';
import ContactCard from '../../components/ContactCard';
import SocialLinkModal from '../../components/SocialLinkModal';
import AppShortcutsModal from '../../components/AppShortcutsModal';
import { styles } from './styles';
import { saveAppState, loadAppState } from '../../utils/statePersistence';
import { AppState } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { BannerAd, BannerAdSize, TestIds } from 'react-native-google-mobile-ads';
import { scaleDimension, getTextStyle } from '../../utils/textScaling';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function App() {
  // State variables
  const { theme } = useTheme();
  const colors = theme === 'light' ? LIGHT_COLORS : COLORS;
  const [contacts, setContacts] = useState([]);
  const [filteredContacts, setFilteredContacts] = useState([]);
  const [tetheredContacts, setTetheredContacts] = useState([]);
  const [pinnedContacts, setPinnedContacts] = useState([]);
  const [search, setSearch] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [socialModalVisible, setSocialModalVisible] = useState(false);
  const [socialUrl, setSocialUrl] = useState('');
  const [selectedContact, setSelectedContact] = useState(null);
  const [selectedSocial, setSelectedSocial] = useState('');
  const [activeButton, setActiveButton] = useState(null);
  const [editingContact, setEditingContact] = useState(null);
  const [manualContactModalVisible, setManualContactModalVisible] = useState(false);
  const [newManualContact, setNewManualContact] = useState({
    name: '',
    phone: '',
    email: '',
    saveToDevice: false
  });
  
  // Replace the three separate country picker states with a single state
  const [countryPickerContext, setCountryPickerContext] = useState(null); // null, 'search', 'manual', 'phoneEdit'
  
  const [selectedCountry, setSelectedCountry] = useState({
    name: 'Select Country',
    dial_code: '+',
    code: '',
    flag: '🌍'
  });
  const [countrySearch, setCountrySearch] = useState('');
  const [expandedContacts, setExpandedContacts] = useState(new Set());
  const [socialLinkModalVisible, setSocialLinkModalVisible] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState(null);
  const [showShortcutsModal, setShowShortcutsModal] = useState(false);
  const [customAlert, setCustomAlert] = useState({
    visible: false,
    title: '',
    message: '',
    buttons: []
  });
  const [editingPhone, setEditingPhone] = useState(null);
  const [phoneEditModalVisible, setPhoneEditModalVisible] = useState(false);
  const [editedPhone, setEditedPhone] = useState('');
  const [searchModalVisible, setSearchModalVisible] = useState(false);
  const [countryPickerContact, setCountryPickerContact] = useState(null);
  const [editingEmail, setEditingEmail] = useState(null);
  const [emailEditModalVisible, setEmailEditModalVisible] = useState(false);
  const [editedEmail, setEditedEmail] = useState('');
  // Add new state for sorting
  const [sortMode, setSortMode] = useState('newest'); // 'newest', 'oldest', 'alphabetical'

  // Social media platforms configuration
  const socialPlatforms = SOCIAL_PLATFORMS;

  const insets = useSafeAreaInsets();

  // Add app state listener
  useEffect(() => {
    let isMounted = true;
    const subscription = AppState.addEventListener('change', async (nextAppState) => {
      if (nextAppState === 'background') {
        // Save state when app goes to background
        await saveAppState({
          contacts,
          tetheredContacts,
          pinnedContacts,
          expandedContacts
        });
      } else if (nextAppState === 'active' && isMounted) {
        // Only load state if the component is still mounted
        const savedState = await loadAppState();
        if (savedState && isMounted) {
          // Only update state if we have saved state and component is mounted
          setContacts(prevContacts => savedState.contacts || prevContacts);
          setTetheredContacts(prevTethered => savedState.tetheredContacts || prevTethered);
          setPinnedContacts(prevPinned => savedState.pinnedContacts || prevPinned);
          setExpandedContacts(prevExpanded => savedState.expandedContacts || prevExpanded);
        }
      }
    });

    return () => {
      isMounted = false;
      subscription.remove();
    };
  }, [contacts, tetheredContacts, pinnedContacts, expandedContacts]);

  // Load device contacts
  const loadContacts = useCallback(async () => {
    setLoading(true);
    try {
      // Try to load saved state first
      const savedState = await loadAppState();
      if (savedState) {
        // Ensure all contacts in saved state have timestamps
        const contactsWithTimestamps = savedState.contacts.map(contact => ({
          ...contact,
          timestamp: contact.timestamp || Date.now()
        }));
        const tetheredWithTimestamps = savedState.tetheredContacts.map(contact => ({
          ...contact,
          timestamp: contact.timestamp || Date.now()
        }));
        const pinnedWithTimestamps = savedState.pinnedContacts.map(contact => ({
          ...contact,
          timestamp: contact.timestamp || Date.now()
        }));
        
        setContacts(contactsWithTimestamps);
        setTetheredContacts(tetheredWithTimestamps);
        setPinnedContacts(pinnedWithTimestamps);
        setExpandedContacts(savedState.expandedContacts || new Set());
      }

      const { status } = await Contacts.requestPermissionsAsync();
      if (status === 'granted') {
        const { data } = await Contacts.getContactsAsync({
          fields: [Contacts.Fields.Name, Contacts.Fields.PhoneNumbers, Contacts.Fields.Emails],
        });

        const timestamp = Date.now();
        const formattedContacts = data
          .filter(contact => contact.phoneNumbers?.length > 0)
          .map(contact => ({
            id: contact.id,
            name: contact.name,
            phone: contact.phoneNumbers[0].number.replace(/\s+/g, ''),
            email: contact.emails?.[0]?.email || null,
            timestamp: timestamp // Add timestamp to all contacts
          }));

        // Only update contacts if we don't have saved state
        if (!savedState) {
          setContacts(formattedContacts);
          setFilteredContacts(formattedContacts);
        }
      }
    } catch (error) {
      console.error("Error loading contacts:", error);
      Alert.alert("Error", "Failed to load contacts");
    } finally {
      setLoading(false);
    }
  }, []);

  // Load saved tethered contacts and pinned contacts
  const loadTetheredContacts = useCallback(async () => {
    try {
      const savedContacts = await AsyncStorage.getItem('tetheredContacts');
      const savedPinnedContacts = await AsyncStorage.getItem('pinnedContacts');
      
      if (savedContacts) {
        setTetheredContacts(JSON.parse(savedContacts));
      }
      if (savedPinnedContacts) {
        setPinnedContacts(JSON.parse(savedPinnedContacts));
      }
    } catch (error) {
      console.error('Error loading tethered contacts:', error);
      Alert.alert("Error", "Failed to load saved contacts");
    }
  }, []);

  // Save tethered contacts and pinned contacts
  const saveTetheredContacts = useCallback(async (contacts, pinned = pinnedContacts) => {
    try {
      await AsyncStorage.setItem('tetheredContacts', JSON.stringify(contacts));
      await AsyncStorage.setItem('pinnedContacts', JSON.stringify(pinned));
    } catch (error) {
      console.error('Error saving tethered contacts:', error);
      Alert.alert("Error", "Failed to save contacts");
    }
  }, [pinnedContacts, tetheredContacts, socialPlatforms, saveTetheredContacts]);

  // Toggle pin status for a contact
  const togglePinContact = useCallback((contactId) => {
    const isPinned = pinnedContacts.some(c => c.id === contactId);
    
    if (isPinned) {
      // Unpin the contact
      const newPinned = pinnedContacts.filter(c => c.id !== contactId);
      setPinnedContacts(newPinned);
      saveTetheredContacts(tetheredContacts, newPinned);
    } else {
      // Pin the contact (max 5)
      if (pinnedContacts.length >= 5) {
        Alert.alert("Limit Reached", "You can only pin up to 5 contacts");
        return;
      }
      
      // Find the contact in tethered contacts
      const contactToPin = tetheredContacts.find(c => c.id === contactId);
      if (contactToPin) {
        // Ensure we have a complete copy of the contact with all social links
        const completeContact = {
          ...contactToPin,
          socialLinks: {
            ...contactToPin.socialLinks,
            // Ensure all social platforms have a value (null if not set)
            ...Object.keys(socialPlatforms).reduce((acc, platform) => {
              acc[platform] = contactToPin.socialLinks?.[platform] || null;
              return acc;
            }, {})
          }
        };
        
        const newPinned = [...pinnedContacts, completeContact];
        setPinnedContacts(newPinned);
        saveTetheredContacts(tetheredContacts, newPinned);
      }
    }
  }, [pinnedContacts, tetheredContacts, socialPlatforms, saveTetheredContacts]);

  // Update the addManualContact function
  const addManualContact = useCallback(async () => {
    if (!newManualContact.name.trim()) {
      setCustomAlert({
        visible: true,
        title: 'Error',
        message: 'Please enter a contact name',
        buttons: [
          { text: 'OK', onPress: () => setCustomAlert(prev => ({ ...prev, visible: false })) }
        ]
      });
      return;
    }

    // Check if trying to save to device without phone number
    if (newManualContact.saveToDevice && !newManualContact.phone) {
      setCustomAlert({
        visible: true,
        title: 'Error',
        message: 'Phone number is required to save contact to device',
        buttons: [
          { text: 'OK', onPress: () => setCustomAlert(prev => ({ ...prev, visible: false })) }
        ]
      });
      return;
    }

    // Validate email if provided, regardless of phone number
    if (newManualContact.email && newManualContact.email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(newManualContact.email.trim())) {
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
    }

    // Only validate phone number if it's provided
    if (newManualContact.phone) {
      if (!validatePhoneNumber(newManualContact.phone)) {
        setCustomAlert({
          visible: true,
          title: 'Error',
          message: 'Please enter a valid phone number',
          buttons: [
            { text: 'OK', onPress: () => setCustomAlert(prev => ({ ...prev, visible: false })) }
          ]
        });
        return;
      }

      // Check if country code is selected only if phone number is provided
      if (!selectedCountry.code) {
        setCustomAlert({
          visible: true,
          title: 'Error',
          message: 'Please select a country code',
          buttons: [
            { text: 'OK', onPress: () => setCustomAlert(prev => ({ ...prev, visible: false })) }
          ]
        });
        return;
      }

      // Format the phone number with the selected country code
      const formattedPhone = formatPhoneNumber(newManualContact.phone, selectedCountry.dial_code.replace('+', ''));
      if (!formattedPhone) {
        setCustomAlert({
          visible: true,
          title: 'Error',
          message: 'Invalid phone number format',
          buttons: [
            { text: 'OK', onPress: () => setCustomAlert(prev => ({ ...prev, visible: false })) }
          ]
        });
        return;
      }

      // Ensure the formatted phone number has a + prefix
      const finalPhone = formattedPhone.startsWith('+') ? formattedPhone : `+${formattedPhone}`;

      // If saveToDevice is true, show alert before saving
      if (newManualContact.saveToDevice) {
        try {
          const { status } = await Contacts.requestPermissionsAsync();
          if (status === 'granted') {
            // Create contact with the correct Expo Contacts format
            const newContact = {
              name: newManualContact.name.trim(),
              firstName: newManualContact.name.trim(),
              lastName: '',
              phoneNumbers: [{
                label: 'mobile',
                number: finalPhone
              }]
            };

            // Add email if it exists and is valid
            if (newManualContact.email && newManualContact.email.trim()) {
              newContact.emails = [{
                label: 'home',
                email: newManualContact.email.trim()
              }];
            }

            // Add the contact to the device
            const contactId = await Contacts.addContactAsync(newContact);
            if (!contactId) {
              throw new Error('Failed to create contact');
            }

            // Show success alert for device contact and auto-close
            setCustomAlert({
              visible: true,
              title: 'Success',
              message: '✓ Contact has been saved to your device contacts.',
              buttons: []
            });

            // Auto-close the alert and modal after 1.5 seconds
            setTimeout(() => {
              setCustomAlert(prev => ({ ...prev, visible: false }));
              setManualContactModalVisible(false);
              setNewManualContact({ name: '', phone: '', email: '', saveToDevice: false });
              setSelectedCountry({
                name: 'Select Country',
                dial_code: '+',
                code: '',
                flag: '🌍'
              });
            }, 1500);

            // Save to app as well
            const timestamp = Date.now();
            const appContact = {
              id: `device_${contactId}`,
              name: newManualContact.name.trim(),
              phone: finalPhone,
              email: newManualContact.email ? newManualContact.email.trim() : '',
              countryCode: selectedCountry.code,
              countryName: selectedCountry.name,
              countryFlag: selectedCountry.flag,
              countryDialCode: selectedCountry.dial_code,
              isDeviceContact: true,
              timestamp: timestamp,
              socialLinks: Object.keys(socialPlatforms).reduce((acc, platform) => {
                acc[platform] = null;
                return acc;
              }, {})
            };

            const newTetheredContacts = [...tetheredContacts, appContact];
            setTetheredContacts(newTetheredContacts);
            saveTetheredContacts(newTetheredContacts);
          } else {
            setCustomAlert({
              visible: true,
              title: 'Permission Denied',
              message: 'Please grant contacts permission to save to device contacts.',
              buttons: [{ text: 'OK', onPress: () => setCustomAlert(prev => ({ ...prev, visible: false })) }]
            });
          }
        } catch (error) {
          console.error('Error saving to device contacts:', error);
          setCustomAlert({
            visible: true,
            title: 'Warning',
            message: 'Failed to save contact to device. It will be saved in the app only.',
            buttons: [{ text: 'OK', onPress: () => setCustomAlert(prev => ({ ...prev, visible: false })) }]
          });
        }
      } else {
        // Save only to app if saveToDevice is false
        const timestamp = Date.now();
        const newContact = {
          id: `manual_${timestamp}`,
          name: newManualContact.name.trim(),
          phone: finalPhone,
          email: newManualContact.email ? newManualContact.email.trim() : '',
          countryCode: selectedCountry.code,
          countryName: selectedCountry.name,
          countryFlag: selectedCountry.flag,
          countryDialCode: selectedCountry.dial_code,
          isDeviceContact: false,
          timestamp: timestamp,
          socialLinks: Object.keys(socialPlatforms).reduce((acc, platform) => {
            acc[platform] = null;
            return acc;
          }, {})
        };

        const newTetheredContacts = [...tetheredContacts, newContact];
        setTetheredContacts(newTetheredContacts);
        saveTetheredContacts(newTetheredContacts);

        setManualContactModalVisible(false);
        setNewManualContact({ name: '', phone: '', email: '', saveToDevice: false });
        setSelectedCountry({
          name: 'Select Country',
          dial_code: '+',
          code: '',
          flag: '🌍'
        });
      }
    } else {
      // Handle case when no phone number is provided
      const timestamp = Date.now();
      const newContact = {
        id: `manual_${timestamp}`,
        name: newManualContact.name.trim(),
        phone: '',
        email: newManualContact.email ? newManualContact.email.trim() : '',
        countryCode: '',
        countryName: '',
        countryFlag: '',
        countryDialCode: '',
        isDeviceContact: false,
        timestamp: timestamp,
        socialLinks: Object.keys(socialPlatforms).reduce((acc, platform) => {
          acc[platform] = null;
          return acc;
        }, {})
      };

      const newTetheredContacts = [...tetheredContacts, newContact];
      setTetheredContacts(newTetheredContacts);
      saveTetheredContacts(newTetheredContacts);

      setManualContactModalVisible(false);
      setNewManualContact({ name: '', phone: '', email: '', saveToDevice: false });
      setSelectedCountry({
        name: 'Select Country',
        dial_code: '+',
        code: '',
        flag: '🌍'
      });
    }
  }, [newManualContact, tetheredContacts, socialPlatforms, saveTetheredContacts, selectedCountry]);

  // Add contact to tethered list
  const addTetheredContact = useCallback((contact) => {
    // Check if the contact is already in the tethered contacts list
    if (tetheredContacts.some(tab => tab.id === contact.id)) {
      // Show custom alert that contact is already added
      setCustomAlert({
        visible: true,
        title: "Already Added",
        message: `${contact.name} is already in your tethers list.`,
        buttons: [
          {
            text: "OK",
            onPress: () => {
              // Close the search modal and clear search state
              setSearchModalVisible(false);
              setSearch('');
              setFilteredContacts([]);
              setSelectedContact(null);
            }
          }
        ]
      });
      return;
    }

    // Check if phone number has country code
    const hasCountryCode = contact.phone && contact.phone.startsWith('+');
    
    if (!hasCountryCode) {
      // Show country code selection modal
      setSelectedContact(contact);
      setCountryPickerContext('search');
      return;
    }

    // If the phone number already has a country code, use it as is
    const timestamp = Date.now();
    const newContact = {
      ...contact,
      id: `search_${timestamp}`, // Add timestamp to ID for sorting
      phone: contact.phone,
      countryCode: contact.countryCode || '',
      countryName: contact.countryName || '',
      countryFlag: contact.countryFlag || '',
      countryDialCode: contact.countryDialCode || '',
      isDeviceContact: true,
      timestamp: timestamp, // Add timestamp field for sorting
      socialLinks: Object.keys(socialPlatforms).reduce((acc, platform) => {
        acc[platform] = null;
        return acc;
      }, {})
    };

    // Update both tethered and pinned contacts if needed
    const newTetheredContacts = [...tetheredContacts, newContact];
    setTetheredContacts(newTetheredContacts);
    saveTetheredContacts(newTetheredContacts);
    
    // Close the search modal and clear search state
    setSearchModalVisible(false);
    setSearch('');
    setFilteredContacts([]);
    setSelectedContact(null);
  }, [tetheredContacts, socialPlatforms, saveTetheredContacts]);


  const handleSocialLinkLongPress = useCallback((contact, platform) => {
    // For WhatsApp and Telegram, we only show Cancel and Remove Link options
    const isMessagingPlatform = platform === 'whatsapp' || platform === 'telegram';
    
    if (Platform.OS === 'ios') {
      const options = isMessagingPlatform 
        ? ['Cancel', 'Remove'] 
        : ['Cancel', 'Edit', 'Remove'];
      
      const cancelButtonIndex = 0;
      const destructiveButtonIndex = isMessagingPlatform ? 1 : 2;
      
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options,
          cancelButtonIndex,
          destructiveButtonIndex,
        },
        (buttonIndex) => {
          if (!isMessagingPlatform && buttonIndex === 1) {
            // Edit Link option (only for non-messaging platforms)
            setSelectedContact(contact);
            setSelectedSocial(platform);
            setSocialUrl(contact.socialLinks?.[platform] || '');
            setSocialModalVisible(true);
          } else if ((isMessagingPlatform && buttonIndex === 1) || 
                    (!isMessagingPlatform && buttonIndex === 2)) {
            // Remove Link option
            const updatedTetheredContacts = tetheredContacts.map(item => 
              item.id === contact.id 
                ? {
                    ...item,
                    socialLinks: {
                      ...item.socialLinks,
                      [platform]: null
                    }
                  }
                : item
            );
            
            // Update pinned contacts if this contact is pinned
            let updatedPinned = pinnedContacts;
            if (pinnedContacts.some(c => c.id === contact.id)) {
              updatedPinned = pinnedContacts.map(item => 
                item.id === contact.id 
                  ? {
                      ...item,
                      socialLinks: {
                        ...item.socialLinks,
                        [platform]: null
                      }
                    }
                  : item
              );
            }
            
            setTetheredContacts(updatedTetheredContacts);
            setPinnedContacts(updatedPinned);
            saveTetheredContacts(updatedTetheredContacts, updatedPinned);
          }
        }
      );
    } else {
      // Use custom alert for Android
      const platformName = platform.charAt(0).toUpperCase() + platform.slice(1);
      
      // Create buttons array based on platform type
      const buttons = [
        { 
          text: 'Cancel',
          onPress: () => {}
        }
      ];
      
      // Only add Edit Link for non-messaging platforms or Signal
      if (!isMessagingPlatform || platform === 'signal') {
        buttons.push({
          text: 'Edit',
          onPress: () => {
            setSelectedContact(contact);
            setSelectedSocial(platform);
            setSocialUrl(contact.socialLinks?.[platform] || '');
            setSocialModalVisible(true);
          }
        });
      }
      
      // Add Remove Link option
      buttons.push({
        text: 'Remove',
        onPress: () => {
          const updatedTetheredContacts = tetheredContacts.map(item => 
            item.id === contact.id 
              ? {
                  ...item,
                  socialLinks: {
                    ...item.socialLinks,
                    [platform]: null
                  }
                }
              : item
          );
          
          // Update pinned contacts if this contact is pinned
          let updatedPinned = pinnedContacts;
          if (pinnedContacts.some(c => c.id === contact.id)) {
            updatedPinned = pinnedContacts.map(item => 
              item.id === contact.id 
                ? {
                    ...item,
                    socialLinks: {
                      ...item.socialLinks,
                      [platform]: null
                    }
                  }
                : item
            );
          }
          
          setTetheredContacts(updatedTetheredContacts);
          setPinnedContacts(updatedPinned);
          saveTetheredContacts(updatedTetheredContacts, updatedPinned);
        }
      });
      
      // Use custom alert component instead of standard Alert
      setCustomAlert({
        visible: true,
        title: `${platformName} Link Options`,
        message: 'Choose an action for this social link',
        buttons
      });
    }
  }, [tetheredContacts, pinnedContacts, saveTetheredContacts]);

  // Update the handleAddSocialLink function
  const handleAddSocialLink = useCallback(() => {
    if (!socialUrl && !['whatsapp', 'telegram'].includes(selectedSocial)) {
      setCustomAlert({
        visible: true,
        title: 'Invalid Input',
        message: `Please enter a valid ${selectedSocial} ${selectedSocial === 'email' ? 'address' : 'username or URL'}`,
        buttons: [
          {
            text: 'OK',
            onPress: () => setCustomAlert(prev => ({ ...prev, visible: false }))
          }
        ]
      });
      return;
    }

    // Add specific validation for Facebook URLs
    if (selectedSocial === 'facebook') {
      if (!socialUrl.includes('facebook.com')) {
        setCustomAlert({
          visible: true,
          title: "Invalid Facebook URL",
          message: "Please enter a valid Facebook URL (e.g., https://www.facebook.com/...)",
          buttons: [
            {
              text: "OK",
              onPress: () => setCustomAlert(prev => ({ ...prev, visible: false }))
            }
          ]
        });
        return;
      }
    }

    // Add specific validation for LinkedIn URLs
    if (selectedSocial === 'linkedin') {
      if (!socialUrl.includes('linkedin.com')) {
        setCustomAlert({
          visible: true,
          title: "Invalid LinkedIn URL",
          message: "Please enter a valid LinkedIn URL (e.g., https://www.linkedin.com/...)",
          buttons: [
            {
              text: "OK",
              onPress: () => setCustomAlert(prev => ({ ...prev, visible: false }))
            }
          ]
        });
        return;
      }
    }

    const validatedLink = validateSocialLink(selectedSocial, socialUrl);
    if (!validatedLink && !['whatsapp', 'telegram'].includes(selectedSocial)) {
      setCustomAlert({
        visible: true,
        title: 'Invalid Input',
        message: `Please enter a valid ${selectedSocial} ${selectedSocial === 'email' ? 'address' : 'username or URL'}`,
        buttons: [
          {
            text: 'OK',
            onPress: () => setCustomAlert(prev => ({ ...prev, visible: false }))
          }
        ]
      });
      return;
    }

    const updatedTetheredContacts = tetheredContacts.map(contact => {
      if (contact.id === selectedContact.id) {
        return {
          ...contact,
          socialLinks: {
            ...contact.socialLinks,
            [selectedSocial]: validatedLink || socialUrl
          }
        };
      }
      return contact;
    });

    const updatedPinnedContacts = pinnedContacts.map(contact => {
      if (contact.id === selectedContact.id) {
        return {
          ...contact,
          socialLinks: {
            ...contact.socialLinks,
            [selectedSocial]: validatedLink || socialUrl
          }
        };
      }
      return contact;
    });

    setTetheredContacts(updatedTetheredContacts);
    setPinnedContacts(updatedPinnedContacts);
    saveTetheredContacts(updatedTetheredContacts, updatedPinnedContacts);
    setSocialModalVisible(false);
    setSocialUrl('');
    setSelectedSocial('');
    setActiveButton(null);
  }, [selectedContact, selectedSocial, socialUrl, tetheredContacts, pinnedContacts, saveTetheredContacts]);

  // Update the handleSocialButtonPress function
  const handleSocialButtonPress = useCallback((platform, contact, shouldOpen = true) => {
    if (platform === 'email' && contact.socialLinks?.email) {
      // Only open email client if shouldOpen is true
      if (shouldOpen) {
        Linking.openURL(contact.socialLinks.email).catch(err => {
          console.error('Failed to open email:', err);
          Alert.alert('Error', 'Could not open email client');
        });
      } else {
        // Just update the contact without opening email client
        const updatedTetheredContacts = tetheredContacts.map(item => 
          item.id === contact.id ? contact : item
        );
        
        const updatedPinnedContacts = pinnedContacts.map(item => 
          item.id === contact.id ? contact : item
        );
        
        setTetheredContacts(updatedTetheredContacts);
        setPinnedContacts(updatedPinnedContacts);
        saveTetheredContacts(updatedTetheredContacts, updatedPinnedContacts);
      }
    } else if (['whatsapp', 'telegram', 'signal'].includes(platform)) {
      if (!contact.phone && platform !== 'signal') {
        // Show phone edit modal directly for empty phone numbers
        setEditingPhone(contact);
        setEditedPhone('');
        setPhoneEditModalVisible(true);
        return;
      }

      const existingLink = contact.socialLinks?.[platform];
    
      if (!existingLink) {
        // Show custom alert with options for adding the link
        setCustomAlert({
          visible: true,
          title: `Add ${platform.charAt(0).toUpperCase() + platform.slice(1)} Contact`,
          message: 'Choose how to add this contact',
          buttons: [
            {
              text: 'Cancel',
              onPress: () => {},
              style: { backgroundColor: theme === 'light' ? '#F5F5F7' : COLORS.background }
            },
            {
              text: 'Add',
              onPress: () => {
                if (platform === 'signal' && !contact.phone) {
                  setSelectedContact(contact);
                  setSelectedSocial(platform);
                  setSocialUrl(''); // Reset the URL input
                  setSocialModalVisible(true);
                  return;
                }
                const phone = contact.phone.replace(/\D/g, '');
                const updatedContact = {
                  ...contact,
                  socialLinks: {
                    ...contact.socialLinks,
                    [platform]: SOCIAL_PLATFORMS[platform].autoLink(phone)
                  }
                };
                
                const updatedContacts = tetheredContacts.map(c => 
                  c.id === contact.id ? updatedContact : c
                );
                
                const updatedPinned = pinnedContacts.map(c => 
                  c.id === contact.id ? updatedContact : c
                );
                
                setTetheredContacts(updatedContacts);
                setPinnedContacts(updatedPinned);
                saveTetheredContacts(updatedContacts, updatedPinned);
              },
              style: { 
                backgroundColor: platform === 'whatsapp' ? '#25D366' : 
                               platform === 'telegram' ? '#0088CC' : 
                               platform === 'signal' ? '#3A76F0' : 
                               COLORS.primary 
              }
            },
            ...(platform !== 'whatsapp' && platform !== 'telegram' ? [{
              text: 'Link',
              onPress: () => {
                setSelectedContact(contact);
                setSelectedSocial(platform);
                setSocialUrl(''); // Reset the URL input
                setSocialModalVisible(true);
              },
              style: { backgroundColor: SOCIAL_PLATFORMS[platform]?.color || COLORS.primary }
            }] : [])
          ]
        });
      } else {
        setActiveButton(platform);
        if (platform === 'whatsapp') {
          // Try WhatsApp app first, then fallback to web
          Linking.openURL(`https://wa.me/${contact.phone.replace(/\D/g, '')}`).catch(() => {
            Linking.openURL(`https://wa.me/${contact.phone.replace(/\D/g, '')}`).catch(err => {
              console.error('Failed to open WhatsApp:', err);
              Alert.alert('Error', 'Failed to open WhatsApp');
            });
          });
        } else if (platform === 'telegram') {
          // Try Telegram app first, then fallback to web
          Linking.openURL(`tg://resolve?phone=${contact.phone.replace(/\D/g, '')}`).catch(() => {
            Linking.openURL(`https://t.me/${contact.phone.replace(/\D/g, '')}`).catch(err => {
              console.error('Failed to open Telegram:', err);
              Alert.alert('Error', 'Failed to open Telegram');
            });
          });
        } else if (platform === 'signal') {
          // For Signal, use the existing link directly
          Linking.openURL(existingLink).catch(err => {
            console.error('Failed to open Signal:', err);
            Alert.alert('Error', 'Failed to open Signal');
          });
        }
        
        setTimeout(() => setActiveButton(null), 1000);
      }
    } else {
      setActiveButton(platform);
      setSelectedContact(contact);
      setSelectedSocial(platform);
      
      const link = contact.socialLinks?.[platform];
      
      if (link) {
        // For other platforms, try app first if available, then fallback to web
        const appScheme = {
          instagram: Platform.select({
            ios: 'instagram://',
            android: 'instagram://'
          }),
          facebook: Platform.select({
            ios: 'fb://profile/',
            android: 'fb://profile/'
          }),
          twitter: 'x://',
          linkedin: 'linkedin://',
          messenger: 'fb-messenger://',
          snapchat: 'snapchat://',
          threads: 'threads://',
          signal: 'signal://',
          email: 'mailto:'
        }[platform];

        if (appScheme) {
          if (platform === 'facebook' || platform === 'instagram' || platform === 'snapchat') {
            // For Facebook, Instagram, and Snapchat, just open the URL directly
            Linking.openURL(link).catch(err => {
              console.error(`Failed to open ${platform}:`, err);
              Alert.alert('Error', `Failed to open ${platform}`);
            });
          } else {
            // For other platforms, try app first, then fallback to web
            Linking.openURL(appScheme).catch(() => {
              Linking.openURL(link).catch(err => {
                console.error('Failed to open link:', err);
                Alert.alert('Error', 'Failed to open this link');
              });
            });
          }
        } else {
          Linking.openURL(link).catch(err => {
            console.error('Failed to open link:', err);
            Alert.alert('Error', 'Failed to open this link');
          });
        }
      } else {
        // Show social modal directly for all platforms
        setSocialUrl(''); // Reset the URL input
        setSocialModalVisible(true);
      }
  
      setTimeout(() => setActiveButton(null), 1000);
    }
  }, [tetheredContacts, pinnedContacts, saveTetheredContacts, theme]);

  // Remove contact
  const handleRemoveContact = useCallback((contactId) => {
    const { updatedTethered, updatedPinned } = syncContactState(
      tetheredContacts,
      pinnedContacts,
      contactId,
      { deleted: true }
    );
    
    const filteredTethered = updatedTethered.filter(contact => !contact.deleted);
    const filteredPinned = updatedPinned.filter(contact => !contact.deleted);
    
    setTetheredContacts(filteredTethered);
    setPinnedContacts(filteredPinned);
    saveTetheredContacts(filteredTethered, filteredPinned);
  }, [tetheredContacts, pinnedContacts, saveTetheredContacts]);

  // Handle search
  const handleSearch = useCallback((text) => {
    setSearch(text);
    if (text.trim() === '') {
      setFilteredContacts(contacts);
    } else {
      const searchText = text.toLowerCase().trim();
      const filtered = contacts.filter(contact => {
        const nameMatch = contact.name?.toLowerCase().includes(searchText);
        const phoneMatch = contact.phone?.toLowerCase().includes(searchText);
        const emailMatch = contact.email?.toLowerCase().includes(searchText);
        return nameMatch || phoneMatch || emailMatch;
      });
      setFilteredContacts(filtered);
    }
  }, [contacts]);

  // Initial data load
  useEffect(() => {
    loadContacts();
    loadTetheredContacts();
  }, [loadContacts, loadTetheredContacts]);

  // Add sorting function
  const getSortedContacts = useCallback((contacts) => {
    // First, ensure all contacts have a timestamp
    const contactsWithTimestamps = contacts.map(contact => ({
      ...contact,
      timestamp: contact.timestamp || Date.now() // Use current time as fallback
    }));

    // Get pinned and unpinned contacts
    const pinnedIds = pinnedContacts.map(c => c.id);
    const pinned = contactsWithTimestamps.filter(c => pinnedIds.includes(c.id));
    const unpinned = contactsWithTimestamps.filter(c => !pinnedIds.includes(c.id));

    // Sort pinned contacts by the same criteria
    let sortedPinned;
    let sortedUnpinned;

    switch (sortMode) {
      case 'alphabetical':
        const nameSort = (a, b) => {
          // Handle null/undefined names
          const nameA = (a.name || '').toLowerCase().trim();
          const nameB = (b.name || '').toLowerCase().trim();
          return nameA.localeCompare(nameB, undefined, { sensitivity: 'base' });
        };
        sortedPinned = [...pinned].sort(nameSort);
        sortedUnpinned = [...unpinned].sort(nameSort);
        break;

      case 'oldest':
        const oldestSort = (a, b) => a.timestamp - b.timestamp;
        sortedPinned = [...pinned].sort(oldestSort);
        sortedUnpinned = [...unpinned].sort(oldestSort);
        break;

      case 'newest':
      default:
        const newestSort = (a, b) => b.timestamp - a.timestamp;
        sortedPinned = [...pinned].sort(newestSort);
        sortedUnpinned = [...unpinned].sort(newestSort);
        break;
    }

    return [...sortedPinned, ...sortedUnpinned];
  }, [pinnedContacts, sortMode]);

  // Update the combinedContacts memo to use sorting
  const combinedContacts = useMemo(() => {
    return getSortedContacts(tetheredContacts);
  }, [tetheredContacts, getSortedContacts]);

  // Add sort button handler
  const handleSortPress = useCallback(() => {
    setCustomAlert({
      visible: true,
      title: "Sort Twinles",
      message: `Currently sorted by: ${sortMode === 'newest' ? 'Newest' : sortMode === 'oldest' ? 'Oldest' : 'A to Z'}`,
      buttons: [
        {
          text: "Cancel",
          onPress: () => setCustomAlert(prev => ({ ...prev, visible: false }))
        },
        {
          text: "Newest",
          onPress: () => {
            setSortMode('newest');
            setCustomAlert(prev => ({ ...prev, visible: false }));
          },
          style: sortMode === 'newest' ? { 
            backgroundColor: '#22C55E',
            color: '#FFFFFF'
          } : {}
        },
        {
          text: "Oldest",
          onPress: () => {
            setSortMode('oldest');
            setCustomAlert(prev => ({ ...prev, visible: false }));
          },
          style: sortMode === 'oldest' ? { 
            backgroundColor: '#22C55E',
            color: '#FFFFFF'
          } : {}
        },
        {
          text: "A to Z",
          onPress: () => {
            setSortMode('alphabetical');
            setCustomAlert(prev => ({ ...prev, visible: false }));
          },
          style: sortMode === 'alphabetical' ? { 
            backgroundColor: '#22C55E',
            color: '#FFFFFF'
          } : {}
        }
      ]
    });
  }, [sortMode]);

  // Add this function to handle country selection
  const handleCountrySelect = useCallback((country) => {
    if (selectedContact) {
      // Format the phone number with the selected country code
      const formattedPhone = formatPhoneNumber(selectedContact.phone, country.dial_code.replace('+', ''));
      if (!formattedPhone) {
        Alert.alert('Error', 'Invalid phone number format');
        return;
      }

      // Ensure the formatted phone number has a + prefix
      const finalPhone = formattedPhone.startsWith('+') ? formattedPhone : `+${formattedPhone}`;

      const timestamp = Date.now();
      const updatedContact = {
        ...selectedContact,
        id: `search_${timestamp}`,
        phone: finalPhone,
        countryCode: country.code,
        countryName: country.name,
        countryFlag: country.flag,
        countryDialCode: country.dial_code,
        timestamp: timestamp,
        socialLinks: Object.keys(socialPlatforms).reduce((acc, platform) => {
          acc[platform] = null;
          return acc;
        }, {})
      };

      if (!tetheredContacts.some(tab => tab.id === updatedContact.id)) {
        const newTetheredContacts = [...tetheredContacts, updatedContact];
        setTetheredContacts(newTetheredContacts);
        saveTetheredContacts(newTetheredContacts);
      }
      
      // Close all modals and reset states
      setCountryPickerContext(null);
      setSearchModalVisible(false);
      setSearch('');
      setFilteredContacts([]);
      setSelectedContact(null);
    } else {
      // Handle country selection for manual contact
      setSelectedCountry({
        name: country.name,
        dial_code: country.dial_code,
        code: country.code,
        flag: country.flag
      });
      setCountryPickerContext(null);
    }
  }, [selectedContact, tetheredContacts, socialPlatforms, saveTetheredContacts]);

  // Update the formatPhoneNumber function to better handle international formats
  const formatPhoneNumber = (phone, countryCode) => {
    if (!phone) return null;
    
    // Remove all non-digit characters
    const cleaned = phone.replace(/\D/g, '');
    
    // If the number already starts with the country code, return as is
    if (cleaned.startsWith(countryCode)) {
      return `+${cleaned}`;
    }
    
    // Add the country code if it's not already there
    const formattedNumber = `${countryCode}${cleaned}`;
    
    // Validate the total length (country code + number)
    if (formattedNumber.length < 8 || formattedNumber.length > 15) {
      return null;
    }
    
    return `+${formattedNumber}`;
  };

  // Update the validatePhoneNumber function to support international formats
  const validatePhoneNumber = (phone) => {
    if (!phone) return false;
    
    // Remove all non-digit characters
    const cleaned = phone.replace(/\D/g, '');
    
    // Check if the number is at least 5 digits (minimum valid length)
    if (cleaned.length < 5) return false;
    
    // Check if the number is not too long (maximum valid length)
    if (cleaned.length > 15) return false;
    
    return true;
  };

  // Render manual contact modal
  const renderManualContactModal = useCallback(() => {
    const { theme } = useTheme();
    const colors = theme === 'light' ? LIGHT_COLORS : COLORS;

    const resetForm = () => {
      setNewManualContact({ name: '', phone: '', email: '', saveToDevice: false });
      setSelectedCountry({
        name: 'Select Country',
        dial_code: '+',
        code: '',
        flag: '🌍'
      });
    };

    return (
      <Modal
        visible={manualContactModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          setManualContactModalVisible(false);
          resetForm();
        }}
      >
        <View style={[styles.modalOverlay, { backgroundColor: theme === 'light' ? 'rgba(0, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.7)' }]}> 
          <View style={[styles.modalCard, { 
            backgroundColor: theme === 'light' ? '#e6e4ff' : colors.card,
            borderColor: theme === 'light' ? '#d1ceff' : colors.border,
            borderRadius: scaleDimension(24),
            padding: scaleDimension(24),
            width: '80%',
            maxWidth: scaleDimension(360),
            alignSelf: 'center',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: scaleDimension(4) },
            shadowOpacity: 0.3,
            shadowRadius: scaleDimension(12),
            elevation: 5,
          }]}> 
            <Text style={[getTextStyle('h2', '700'), { color: theme === 'light' ? '#000000' : colors.textPrimary, marginBottom: scaleDimension(16), textAlign: 'center', width: '100%' }]}>Add New Contact</Text>
            <TextInput
              placeholder="Full Name (Required)"
              placeholderTextColor={theme === 'light' ? '#666666' : colors.textSecondary}
              value={newManualContact.name}
              onChangeText={(text) => setNewManualContact(prev => ({...prev, name: text}))}
              style={[{
                backgroundColor: theme === 'light' ? '#d1ceff' : colors.background,
                borderColor: theme === 'light' ? '#d1ceff' : colors.border,
                color: theme === 'light' ? '#000000' : colors.textPrimary,
                borderRadius: scaleDimension(12),
                padding: scaleDimension(16),
                marginBottom: scaleDimension(16),
                ...getTextStyle('bodyLarge'),
                width: '100%',
                alignSelf: 'stretch',
              }]}
            />
            <View style={{ flexDirection: 'row', alignItems: 'center', width: '100%', marginBottom: scaleDimension(16) }}>
              <TouchableOpacity 
                style={{ 
                  backgroundColor: theme === 'light' ? '#d1ceff' : colors.background,
                  borderColor: theme === 'light' ? '#d1ceff' : colors.border,
                  borderRadius: scaleDimension(12),
                  paddingHorizontal: scaleDimension(16),
                  paddingVertical: scaleDimension(12),
                  marginRight: scaleDimension(8),
                  flexDirection: 'row',
                  alignItems: 'center',
                }}
                onPress={() => setCountryPickerContext('manual')}
              >
                <Text style={[styles.countryCodeText, { color: theme === 'light' ? '#000000' : colors.textPrimary, fontSize: scaleDimension(16), fontWeight: '500' }]}>{selectedCountry.flag} {selectedCountry.dial_code}</Text>
                <Ionicons name="chevron-down" size={scaleDimension(20)} color={theme === 'light' ? '#666666' : colors.textSecondary} style={styles.dropdownIcon} />
              </TouchableOpacity>
              <TextInput
                placeholder="Phone Number"
                placeholderTextColor={theme === 'light' ? '#666666' : colors.textSecondary}
                value={newManualContact.phone}
                onChangeText={(text) => setNewManualContact(prev => ({...prev, phone: text}))}
                style={{
                  backgroundColor: theme === 'light' ? '#d1ceff' : colors.background,
                  borderColor: theme === 'light' ? '#d1ceff' : colors.border,
                  color: theme === 'light' ? '#000000' : colors.textPrimary,
                  borderRadius: scaleDimension(12),
                  padding: scaleDimension(16),
                  ...getTextStyle('bodyLarge'),
                  flex: 1,
                  alignSelf: 'stretch',
                }}
                keyboardType="phone-pad"
              />
            </View>
            <TextInput
              placeholder="Email"
              placeholderTextColor={theme === 'light' ? '#666666' : colors.textSecondary}
              value={newManualContact.email}
              onChangeText={(text) => setNewManualContact(prev => ({...prev, email: text}))}
              style={{
                backgroundColor: theme === 'light' ? '#d1ceff' : colors.background,
                borderColor: theme === 'light' ? '#d1ceff' : colors.border,
                color: theme === 'light' ? '#000000' : colors.textPrimary,
                borderRadius: scaleDimension(12),
                padding: scaleDimension(16),
                marginBottom: scaleDimension(16),
                ...getTextStyle('bodyLarge'),
                width: '100%',
                alignSelf: 'stretch',
              }}
              keyboardType="email-address"
            />
            <TouchableOpacity 
              style={[styles.saveToDeviceToggle, { marginTop: scaleDimension(16), marginBottom: scaleDimension(24) }]}
              onPress={() => setNewManualContact(prev => ({...prev, saveToDevice: !prev.saveToDevice}))}
            >
              <View style={[styles.toggleContainer]}> 
                <View style={[styles.toggleCircle, { 
                  width: scaleDimension(24),
                  height: scaleDimension(24),
                  borderRadius: scaleDimension(12),
                  borderWidth: 2,
                  borderColor: colors.textSecondary,
                  marginRight: scaleDimension(12),
                  justifyContent: 'center',
                  alignItems: 'center',
                }, newManualContact.saveToDevice && styles.toggleCircleActive]}> 
                  {newManualContact.saveToDevice && (
                    <Ionicons name="checkmark" size={scaleDimension(16)} color={theme === 'light' ? '#000000' : colors.textLight} />
                  )}
                </View>
                <Text style={[styles.toggleText, { color: theme === 'light' ? '#000000' : colors.textPrimary, fontSize: scaleDimension(16), fontWeight: '500' }]}>Save to device contacts</Text>
              </View>
              <Text style={[styles.toggleDescription, { color: theme === 'light' ? '#666666' : colors.textSecondary, fontSize: scaleDimension(14), marginLeft: scaleDimension(36) }]}> This will add the contact to your phone's contact list </Text>
            </TouchableOpacity>
            <View style={[styles.modalButtonRow, { marginTop: scaleDimension(8) }]}> 
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton, { 
                  backgroundColor: theme === 'light' ? '#e6e4ff' : colors.background,
                  borderColor: theme === 'light' ? '#d1ceff' : colors.border,
                  borderRadius: scaleDimension(12),
                  paddingVertical: scaleDimension(16),
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: scaleDimension(8),
                }]}
                onPress={() => {
                  setManualContactModalVisible(false);
                  resetForm();
                }}
              >
                <Text style={[getTextStyle('button', '600'), { color: theme === 'light' ? '#000000' : colors.textPrimary }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.modalButton, styles.confirmButton, { 
                  backgroundColor: colors.primary,
                  borderRadius: scaleDimension(12),
                  paddingVertical: scaleDimension(16),
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginLeft: scaleDimension(8),
                }]}
                onPress={addManualContact}
              >
                <Text style={[getTextStyle('button', '600'), { color: colors.textLight }]}>Save Contact</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  }, [manualContactModalVisible, newManualContact, selectedCountry, theme, addManualContact]);

  // Render search item
  const renderSearchItem = useCallback(({ item }) => {
    const colors = theme === 'light' ? LIGHT_COLORS : COLORS;
    
    return (
      <TouchableOpacity 
        style={[styles.searchItem, { 
          borderBottomColor: theme === 'light' ? '#d1ceff' : colors.border,
          borderBottomWidth: 1
        }]}
        onPress={() => addTetheredContact(item)}
      >
        <View style={styles.searchItemContent}>
          <View style={[styles.contactInitial, { 
            backgroundColor: theme === 'light' ? '#d1ceff' : colors.background,
            borderColor: theme === 'light' ? '#d1ceff' : colors.border
          }]}>
            <Text style={[styles.initialText, { color: theme === 'light' ? '#000000' : colors.textPrimary }]}>{item.name.charAt(0).toUpperCase()}</Text>
          </View>
          <View style={styles.contactInfo}>
            <Text style={[styles.searchName, { color: theme === 'light' ? '#000000' : colors.textPrimary }]}>{item.name}</Text>
            <Text style={[styles.searchPhone, { color: theme === 'light' ? '#666666' : colors.textSecondary }]}>{item.phone}</Text>
          </View>
        </View>
        <Ionicons name="add-circle" size={24} color={COLORS.primary} style={styles.AddTeherButton}/>
      </TouchableOpacity>
    );
  }, [addTetheredContact, theme]);

  // Add this function to handle contact expansion
  const toggleContactExpansion = useCallback((contactId) => {
    setExpandedContacts(prev => {
      const newSet = new Set();
      if (!prev.has(contactId)) {
        newSet.add(contactId);
      }
      return newSet;
    });
  }, []);

  // Add memoized ContactCard component
  const MemoizedContactCard = React.memo(({ contact, isPinned, isExpanded, activeButton, onToggleExpand, onTogglePin, onRemove, onSocialButtonPress, onSocialLinkLongPress, onEditPhone, onEditEmail, showAddPhoneButton }) => {
    const { theme } = useTheme();
    const isDeviceContact = contact.id.startsWith('device_') || contact.isDeviceContact;
    
    return (
      <ContactCard
        contact={contact}
        isPinned={isPinned}
        isExpanded={isExpanded}
        activeButton={activeButton}
        onToggleExpand={onToggleExpand}
        onTogglePin={onTogglePin}
        onRemove={onRemove}
        onSocialButtonPress={onSocialButtonPress}
        onSocialLinkLongPress={onSocialLinkLongPress}
        onEditPhone={isDeviceContact ? null : onEditPhone}
        onEditEmail={isDeviceContact ? null : onEditEmail}
        showAddPhoneButton={!contact.phone && !isDeviceContact}
        theme={theme}
      />
    );
  });

  // Update the renderTetheredItem function to use the memoized component
  const renderTetheredItem = useCallback(({ item }) => {
    const isPinned = pinnedContacts.some(c => c.id === item.id);
    const isExpanded = expandedContacts.has(item.id);
    const isDeviceContact = item.id.startsWith('device_') || item.isDeviceContact;
    
    return (
      <MemoizedContactCard
        contact={item}
        isPinned={isPinned}
        isExpanded={isExpanded}
        activeButton={activeButton}
        onToggleExpand={toggleContactExpansion}
        onTogglePin={togglePinContact}
        onRemove={handleRemoveContact}
        onSocialButtonPress={handleSocialButtonPress}
        onSocialLinkLongPress={handleSocialLinkLongPress}
        onEditPhone={isDeviceContact ? null : handleEditPhone}
        onEditEmail={isDeviceContact ? null : handleEditEmail}
        showAddPhoneButton={!item.phone && !isDeviceContact}
      />
    );
  }, [pinnedContacts, expandedContacts, activeButton, toggleContactExpansion, togglePinContact, handleRemoveContact, handleSocialButtonPress, handleSocialLinkLongPress, handleEditPhone, handleEditEmail]);

  // Update the FlatList to use getItemLayout for better performance
  const getItemLayout = useCallback((data, index) => ({
    length: 100, // Approximate height of each item
    offset: 100 * index,
    index,
  }), []);
  
  const updateSocialLinksForPhone = useCallback((contact, newPhone) => {
    const updatedLinks = {...contact.socialLinks};
    
    // Update WhatsApp link if it exists
    if (updatedLinks.whatsapp) {
      updatedLinks.whatsapp = socialPlatforms.whatsapp.autoLink(newPhone.replace(/\D/g, ''));
    }
    
    // Update Telegram link if it exists
    if (updatedLinks.telegram) {
      updatedLinks.telegram = socialPlatforms.telegram.autoLink(newPhone.replace(/\D/g, ''));
    }
    
    return {
      ...contact,
      phone: newPhone,
      socialLinks: updatedLinks
    };
  }, [socialPlatforms]);
  
  const renderEditModal = useCallback(() => {
    if (!editingContact) return null;
  
    return (
      <Modal
        visible={!!editingContact}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setEditingContact(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Edit Contact</Text>
            
            <TextInput
              placeholder="Full Name"
              placeholderTextColor={COLORS.textSecondary}
              value={editingContact.name}
              onChangeText={(text) => setEditingContact(prev => ({...prev, name: text}))}
              style={styles.modalInput}
            />
            
            <TextInput
              placeholder="Phone Number"
              placeholderTextColor={COLORS.textSecondary}
              value={editingContact.phone}
              onChangeText={(text) => setEditingContact(prev => ({...prev, phone: text}))}
              style={styles.modalInput}
              keyboardType="phone-pad"
            />
            
            <TextInput
              placeholder="Email"
              placeholderTextColor={COLORS.textSecondary}
              value={editingContact.email || ''}
              onChangeText={(text) => setEditingContact(prev => ({...prev, email: text}))}
              style={styles.modalInput}
              keyboardType="email-address"
            />
            
            <View style={styles.modalButtonRow}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setEditingContact(null)}
              >
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalButton, styles.confirmButton]}
                onPress={() => {
                  let updatedContact = editingContact;
                  
                  // Check if phone number was changed
                  const originalContact = tetheredContacts.find(c => c.id === editingContact.id);
                  if (originalContact.phone !== editingContact.phone) {
                    updatedContact = updateSocialLinksForPhone(editingContact, editingContact.phone);
                  }
  
                  const updatedContacts = tetheredContacts.map(contact => 
                    contact.id === updatedContact.id ? updatedContact : contact
                  );
                  
                  // Update pinned contacts if this contact is pinned
                  let updatedPinned = pinnedContacts;
                  if (pinnedContacts.some(c => c.id === updatedContact.id)) {
                    updatedPinned = pinnedContacts.map(contact => 
                      contact.id === updatedContact.id ? updatedContact : contact
                    );
                  }
                  
                  setTetheredContacts(updatedContacts);
                  setPinnedContacts(updatedPinned);
                  saveTetheredContacts(updatedContacts, updatedPinned);
                  setEditingContact(null);
                }}
              >
                <Text style={styles.buttonText}>Save Changes</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  }, [editingContact, tetheredContacts, pinnedContacts, saveTetheredContacts, updateSocialLinksForPhone]);

  // Render social modal
  const renderSocialModal = useCallback(() => (
    <Modal
      visible={socialModalVisible}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setSocialModalVisible(false)}
    >
      <View style={[styles.modalOverlay, { backgroundColor: theme === 'light' ? 'rgba(0, 0, 0, 0.5)' : COLORS.modalBg }]}>
        <View style={[styles.modalCard, { 
          backgroundColor: theme === 'light' ? '#e6e4ff' : COLORS.card,
          borderColor: theme === 'light' ? '#d1ceff' : COLORS.border
        }]}>
          <Text style={[styles.modalTitle, { color: theme === 'light' ? '#000000' : COLORS.textPrimary }]}>
            {selectedSocial ? `Add ${socialPlatforms[selectedSocial]?.name}` : 'Add Social Link'}
          </Text>
          
          
          <Text style={[styles.modalSubtitle, { color: theme === 'light' ? '#666666' : COLORS.textSecondary }]}>
            {['whatsapp', 'telegram'].includes(selectedSocial)
              ? "We'll use the phone number from this contact"
              : selectedSocial === 'facebook'
              ? "Please enter the full Facebook profile URL (e.g., https://www.facebook.com/username)"
              : selectedSocial === 'linkedin'
              ? "Please enter the full LinkedIn profile URL (e.g., https://www.linkedin.com/in/username)"
              : `Enter ${socialPlatforms[selectedSocial]?.name} username or URL`}
          </Text>
          
          
          {!['whatsapp', 'telegram'].includes(selectedSocial) && (
            <TextInput
              placeholder={
                selectedSocial === 'instagram' ? "@username or instagram.com/username" :
                selectedSocial === 'linkedin' ? "https://www.linkedin.com/in/username" :
                selectedSocial === 'facebook' ? "https://www.facebook.com/username" :
                selectedSocial === 'messenger' ? "Messenger username" :
                selectedSocial === 'email' ? "email@example.com" :
                selectedSocial === 'threads' ? "@username or threads.net/@username" :
                selectedSocial === 'discord' ? "https://discord.com/users/username" :
                "@username or profile URL"
              }
              placeholderTextColor={theme === 'light' ? '#999999' : COLORS.textSecondary}
              value={socialUrl}
              onChangeText={setSocialUrl}
              style={[styles.modalInput, { 
                backgroundColor: theme === 'light' ? '#F5F5F7' : COLORS.background,
                color: theme === 'light' ? '#000000' : COLORS.textPrimary,
                borderColor: theme === 'light' ? '#E5E5EA' : COLORS.border
              }]}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType={selectedSocial === 'email' ? 'email-address' : 'default'}
            />
          )}
          
          <View style={styles.modalButtonRow}>
            <TouchableOpacity 
              style={[styles.modalButton, styles.cancelButton, { 
                backgroundColor: theme === 'light' ? '#F5F5F7' : COLORS.background,
                borderColor: theme === 'light' ? '#E5E5EA' : COLORS.border
              }]}
              onPress={() => setSocialModalVisible(false)}
            >
              <Text style={[styles.buttonText, { color: theme === 'light' ? '#000000' : COLORS.textPrimary }]}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[
                styles.modalButton, 
                styles.confirmButton,
                { backgroundColor: socialPlatforms[selectedSocial]?.color || COLORS.primary }
              ]}
              onPress={handleAddSocialLink}
            >
              <Text style={styles.buttonText}>Add Link</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  ), [socialModalVisible, selectedSocial, socialUrl, socialPlatforms, handleAddSocialLink, theme]);

  const handleAppSelect = async (app) => {
    try {
      // Close the modal first
      setShowShortcutsModal(false);

      // Handle different app types
      switch (app.type) {
        case 'whatsapp':
          await Linking.openURL(Platform.select({
            ios: 'whatsapp://',
            android: 'https://api.whatsapp.com/send'
          }));
          break;
        case 'telegram':
          await Linking.openURL(Platform.select({
            ios: 'tg://',
            android: 'https://telegram.me/'
          }));
          break;
        case 'instagram':
          await Linking.openURL('https://instagram.com/');
          break;
        case 'facebook':
          await Linking.openURL(Platform.select({
            ios: 'fb://',
            android: 'https://facebook.com/'
          }));
          break;
        case 'messenger':
          await Linking.openURL(Platform.select({
            ios: 'fb-messenger://',
            android: 'https://m.me/'
          }));
          break;
        case 'linkedin':
          await Linking.openURL('https://www.linkedin.com/');
          break;
        case 'twitter':
          await Linking.openURL(Platform.select({
            ios: 'x://',
            android: 'https://x.com/'
          }));
          break;
        case 'threads':
          await Linking.openURL('https://www.threads.net/');
          break;
        case 'snapchat':
          await Linking.openURL('https://www.snapchat.com/');
          break;
        case 'email':
          await Linking.openURL('mailto:');
          break;
        default:
          if (app.appStoreId) {
            const storeUrl = Platform.select({
              ios: `itms-apps://apps.apple.com/app/id${app.appStoreId}`,
              android: `market://details?id=${app.appStoreId}`,
            });
            await Linking.openURL(storeUrl);
          }
      }
    } catch (error) {
      console.error('Error opening app:', error);
      Alert.alert(
        'App Not Found',
        'This app is not installed on your device. Would you like to install it?',
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Install',
            onPress: () => {
              if (app.appStoreId) {
                const storeUrl = Platform.select({
                  ios: `itms-apps://apps.apple.com/app/id${app.appStoreId}`,
                  android: `market://details?id=${app.appStoreId}`,
                });
                Linking.openURL(storeUrl);
              }
            },
          },
        ]
      );
    }
  };

  // Add custom alert component
  const renderCustomAlert = useCallback(() => {
    const { theme } = useTheme();
    const colors = theme === 'light' ? LIGHT_COLORS : COLORS;

    return (
      <Modal
        visible={customAlert.visible}
        transparent
        animationType="fade"
        onRequestClose={() => setCustomAlert(prev => ({ ...prev, visible: false }))}
      >
        <View style={[styles.customAlertOverlay, { backgroundColor: theme === 'light' ? 'rgba(0, 0, 0, 0.5)' : colors.modalBg }]}> 
          <View style={[styles.customAlertCard, { 
            backgroundColor: theme === 'light' ? '#e6e4ff' : colors.card,
            borderColor: theme === 'light' ? '#d1ceff' : colors.border,
            borderWidth: theme === 'light' ? 1 : 0,
            borderRadius: scaleDimension(20),
            padding: scaleDimension(24),
            width: '85%',
            maxWidth: scaleDimension(400),
            alignItems: 'center',
            shadowColor: theme === 'light' ? 'rgba(0, 0, 0, 0.15)' : '#000',
            shadowOffset: { width: 0, height: scaleDimension(4) },
            shadowOpacity: theme === 'light' ? 0.15 : 0.2,
            shadowRadius: scaleDimension(12),
            elevation: 5,
          }]}> 
            <Text style={[getTextStyle('h3', '700'), { color: theme === 'light' ? '#000000' : colors.textPrimary, marginBottom: scaleDimension(12), textAlign: 'center' }]}>{customAlert.title}</Text>
            <Text style={[getTextStyle('bodyLarge'), { color: theme === 'light' ? '#666666' : colors.textSecondary, marginBottom: scaleDimension(20), textAlign: 'center' }]}>{customAlert.message}</Text>
            <View style={[styles.customAlertButtons, { gap: scaleDimension(12), width: '100%' }]}> 
              {customAlert.buttons.map((button, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.customAlertButton,
                    button.style || (index === 0 ? {
                      backgroundColor: theme === 'light' ? '#e6e4ff' : colors.background,
                      borderColor: theme === 'light' ? '#d1ceff' : colors.border,
                      borderWidth: theme === 'light' ? 1 : 0,
                      borderRadius: scaleDimension(12),
                      paddingVertical: scaleDimension(14),
                      alignItems: 'center',
                      justifyContent: 'center',
                    } : {
                      backgroundColor: button.style?.backgroundColor || colors.primary,
                      borderColor: button.style?.backgroundColor || colors.primary,
                      borderWidth: 0,
                      borderRadius: scaleDimension(12),
                      paddingVertical: scaleDimension(14),
                      alignItems: 'center',
                      justifyContent: 'center',
                    })
                  ]}
                  onPress={() => {
                    button.onPress();
                    setCustomAlert(prev => ({ ...prev, visible: false }));
                  }}
                >
                  <Text style={[
                    getTextStyle('bodyLarge', '600'),
                    { 
                      color: index === 0 ? (theme === 'light' ? '#000000' : colors.textPrimary) : colors.textLight,
                      opacity: 1,
                      textAlign: 'center',
                    }
                  ]}>
                    {button.text}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>
    );
  }, [customAlert]);

  const handleEditPhone = (contact) => {
    // Initialize default values
    let phoneNumber = '';
    let existingCountry = {
      name: 'Select Country',
      dial_code: '+',
      code: '',
      flag: '🌍'
    };

    // If the contact has a phone number, extract it
    if (contact.phone) {
      // Check if we have saved country information
      if (contact.countryCode && contact.countryName && contact.countryFlag && contact.countryDialCode) {
        // Use the saved country information
        existingCountry = {
          name: contact.countryName,
          dial_code: contact.countryDialCode,
          code: contact.countryCode,
          flag: contact.countryFlag
        };
        // Remove the country code from the phone number and trim any whitespace
        const countryCodeDigits = contact.countryDialCode.replace(/\D/g, '');
        phoneNumber = contact.phone.replace(new RegExp(`^\\+?${countryCodeDigits}`), '').trim();
      } else {
        // Try to extract the country code from the phone number
        const match = contact.phone.match(/^(\+\d+)/);
        if (match) {
          const countryCode = match[1];
          // Find the country in the list
          const country = countries.find(c => c.dial_code === countryCode);
          if (country) {
            existingCountry = {
              name: country.name,
              dial_code: country.dial_code,
              code: country.code,
              flag: country.flag
            };
            // Remove the country code from the phone number and trim any whitespace
            const countryCodeDigits = countryCode.replace(/\D/g, '');
            phoneNumber = contact.phone.replace(new RegExp(`^\\+?${countryCodeDigits}`), '').trim();
          } else {
            // If no country found, just use the full phone number
            phoneNumber = contact.phone.trim();
          }
        } else {
          // If no country code found, just use the full phone number
          phoneNumber = contact.phone.trim();
        }
      }
    }

    // Clean up the phone number to ensure it only contains digits
    phoneNumber = phoneNumber.replace(/\D/g, '');

    // Set the states
    setEditingPhone(contact);
    setEditedPhone(phoneNumber);
    setSelectedCountry(existingCountry);
    setPhoneEditModalVisible(true);
  };

  // Update the handleSavePhone function to use custom alert
  const handleSavePhone = () => {
    if (!selectedCountry || selectedCountry.name === 'Select Country') {
      setCustomAlert({
        visible: true,
        title: "Country Code Required",
        message: "Please select a country code before adding the phone number.",
        buttons: [
          {
            text: "OK",
            onPress: () => setCustomAlert(prev => ({ ...prev, visible: false }))
          }
        ]
      });
      return;
    }

    if (!editedPhone.trim()) {
      setCustomAlert({
        visible: true,
        title: "Phone Number Required",
        message: "Please enter a phone number.",
        buttons: [
          {
            text: "OK",
            onPress: () => setCustomAlert(prev => ({ ...prev, visible: false }))
          }
        ]
      });
      return;
    }

    // Format the phone number with the selected country code
    const formattedPhone = formatPhoneNumber(editedPhone, selectedCountry.dial_code.replace('+', ''));
    if (!formattedPhone) {
      setCustomAlert({
        visible: true,
        title: "Invalid Phone Number",
        message: "Please enter a valid phone number.",
        buttons: [
          {
            text: "OK",
            onPress: () => setCustomAlert(prev => ({ ...prev, visible: false }))
          }
        ]
      });
      return;
    }

    // Validate the phone number length
    if (!validatePhoneNumber(formattedPhone)) {
      setCustomAlert({
        visible: true,
        title: "Invalid Phone Number",
        message: "Please enter a valid phone number with the correct length for the selected country.",
        buttons: [
          {
            text: "OK",
            onPress: () => setCustomAlert(prev => ({ ...prev, visible: false }))
          }
        ]
      });
      return;
    }

    const updatedContact = {
      ...editingPhone,
      phone: formattedPhone,
      countryCode: selectedCountry.code,
      countryName: selectedCountry.name,
      countryFlag: selectedCountry.flag,
      countryDialCode: selectedCountry.dial_code
    };

    // Update both tethered and pinned contacts
    const updatedTetheredContacts = tetheredContacts.map(contact =>
      contact.id === editingPhone.id ? updatedContact : contact
    );

    // Update pinned contacts if this contact is pinned
    let updatedPinnedContacts = pinnedContacts;
    if (pinnedContacts.some(c => c.id === editingPhone.id)) {
      updatedPinnedContacts = pinnedContacts.map(contact =>
        contact.id === editingPhone.id ? updatedContact : contact
      );
    }

    setTetheredContacts(updatedTetheredContacts);
    setPinnedContacts(updatedPinnedContacts);
    saveTetheredContacts(updatedTetheredContacts, updatedPinnedContacts);
    setPhoneEditModalVisible(false);
    setEditedPhone('');
    setSelectedCountry({
      name: 'Select Country',
      dial_code: '+',
      code: '',
      flag: '🌍'
    });
    setCountryPickerContext(null);
    setPhoneEditModalVisible(false);
    setEditingPhone(null);
  };

  const handleAddManualContact = useCallback(() => {
    // Reset country code to default when opening modal
    setSelectedCountry({
      name: 'Select Country',
      dial_code: '+',
      code: '',
      flag: '🌍'
    });
    setManualContactModalVisible(true);
  }, []);

  // Update the phone input handling in the renderPhoneEditModal
  const renderPhoneEditModal = useCallback(() => {
    const { theme } = useTheme();
    const colors = theme === 'light' ? LIGHT_COLORS : COLORS;

    return (
      <Modal
        visible={phoneEditModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => {
          setPhoneEditModalVisible(false);
          setEditingPhone(null);
          setEditedPhone('');
          setSelectedCountry({
            name: 'Select Country',
            dial_code: '+',
            code: '',
            flag: '🌍'
          });
          setCountryPickerContext(null);
        }}
      >
        <View style={[styles.modalOverlay, { backgroundColor: theme === 'light' ? 'rgba(0, 0, 0, 0.5)' : colors.modalBg }]}>
          <View style={[styles.modalCard, { 
            backgroundColor: theme === 'light' ? '#e6e4ff' : colors.card,
            borderColor: theme === 'light' ? '#d1ceff' : colors.border
          }]}>
            <Text style={[styles.modalTitle, { color: theme === 'light' ? '#000000' : colors.textPrimary }]}>
              {editingPhone?.phone ? `Edit Phone Number for ${editingPhone.name}` : `Add Phone Number for ${editingPhone?.name || ''}`}
            </Text>
            <Text style={[styles.modalSubtitle, { color: theme === 'light' ? '#666666' : colors.textSecondary }]}>
              {editingPhone?.phone ? 'Update the phone number for this contact' : 'Please enter the phone number to use with WhatsApp or Telegram'}
            </Text>
            <View style={styles.phoneInputContainer}>
              <TouchableOpacity 
                style={[styles.countryCodeButton, { 
                  backgroundColor: theme === 'light' ? '#d1ceff' : colors.background,
                  borderColor: theme === 'light' ? '#d1ceff' : colors.border
                }]}
                onPress={() => setCountryPickerContext('phoneEdit')}
              >
                <Text style={[styles.countryCodeText, { color: theme === 'light' ? '#000000' : colors.textPrimary }]}>
                  {selectedCountry?.flag || '🌍'} {selectedCountry?.dial_code || '+'}
                </Text>
                <Ionicons name="chevron-down" size={16} color={theme === 'light' ? '#666666' : colors.textSecondary} />
              </TouchableOpacity>
              <TextInput
                style={[styles.modalInput, styles.phoneInput, { 
                  backgroundColor: theme === 'light' ? '#d1ceff' : colors.background,
                  borderColor: theme === 'light' ? '#d1ceff' : colors.border,
                  color: theme === 'light' ? '#000000' : colors.textPrimary
                }]}
                placeholder="Enter phone number"
                value={editedPhone}
                onChangeText={(text) => {
                  // Remove any non-digit characters from the input
                  const cleanedText = text.replace(/\D/g, '');
                  setEditedPhone(cleanedText);
                }}
                keyboardType="phone-pad"
                placeholderTextColor={theme === 'light' ? '#666666' : colors.textSecondary}
                maxLength={15} // Maximum length for international phone numbers
              />
            </View>

            <View style={styles.modalButtonRow}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton, { 
                  backgroundColor: theme === 'light' ? '#e6e4ff' : colors.background,
                  borderColor: theme === 'light' ? '#d1ceff' : colors.border
                }]}
                onPress={() => {
                  setPhoneEditModalVisible(false);
                  setEditingPhone(null);
                  setEditedPhone('');
                  setSelectedCountry({
                    name: 'Select Country',
                    dial_code: '+',
                    code: '',
                    flag: '🌍'
                  });
                  setCountryPickerContext(null);
                }}
              >
                <Text style={[styles.buttonText, { color: theme === 'light' ? '#000000' : colors.textPrimary }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleSavePhone}
              >
                <Text style={styles.buttonText}>{editingPhone?.phone ? 'Update Phone' : 'Add Phone'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  }, [phoneEditModalVisible, editingPhone, editedPhone, selectedCountry, theme, handleSavePhone]);

  // Render search modal
  const renderSearchModal = useCallback(() => {
    const colors = theme === 'light' ? LIGHT_COLORS : COLORS;
    
    return (
      <Modal
        visible={searchModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          setSearchModalVisible(false);
          setSearch('');
          setFilteredContacts(contacts);
        }}
      >
        <View style={[styles.modalOverlay, { backgroundColor: theme === 'light' ? 'rgba(0, 0, 0, 0.5)' : colors.modalBg }]}> 
          <View style={[styles.searchModalCard, { 
            height: '100%',
            backgroundColor: theme === 'light' ? '#e6e4ff' : colors.card,
            borderColor: theme === 'light' ? '#d1ceff' : colors.border,
            borderWidth: theme === 'light' ? 1 : 0,
            borderRadius: scaleDimension(24),
            padding: scaleDimension(24),
            shadowColor: theme === 'light' ? 'rgba(0, 0, 0, 0.15)' : '#000',
            shadowOffset: { width: 0, height: scaleDimension(4) },
            shadowOpacity: theme === 'light' ? 0.15 : 0.2,
            shadowRadius: scaleDimension(12),
            elevation: 5,
            maxWidth: scaleDimension(480),
            alignSelf: 'center',
          }]}> 
            <View style={[styles.searchModalHeader, { marginBottom: scaleDimension(16) }]}> 
              <Text style={[getTextStyle('h3', '700'), styles.searchModalTitle, { color: theme === 'light' ? '#000000' : colors.textPrimary }]}>
                Search Contacts
              </Text>
              <TouchableOpacity onPress={() => { setSearchModalVisible(false); setSearch(''); setFilteredContacts(contacts); }} style={[styles.closeButton, { marginLeft: scaleDimension(8), padding: scaleDimension(8), borderRadius: scaleDimension(12) }]}> 
                <Ionicons name="close" size={scaleDimension(24)} color={theme === 'light' ? '#000000' : colors.textPrimary} />
              </TouchableOpacity>
            </View>
            <View style={[styles.searchModalInputContainer, { 
              backgroundColor: theme === 'light' ? '#d1ceff' : colors.background,
              borderColor: theme === 'light' ? '#d1ceff' : colors.border,
              borderWidth: theme === 'light' ? 1 : 0,
              borderRadius: scaleDimension(12),
              padding: scaleDimension(12),
              marginBottom: scaleDimension(16),
              flexDirection: 'row',
              alignItems: 'center',
              width: '100%',
              minWidth: 0,
              height: scaleDimension(48),
            }]}> 
              <Ionicons name="search" size={scaleDimension(20)} color={theme === 'light' ? '#666666' : colors.textSecondary} style={{ marginRight: scaleDimension(8) }} />
              <TextInput
                style={[getTextStyle('bodyLarge'), styles.searchModalInput, { color: theme === 'light' ? '#000000' : colors.textPrimary, flex: 1, width: '100%', minWidth: 0, height: scaleDimension(48), backgroundColor: 'transparent' }]}
                placeholder="Search contacts..."
                placeholderTextColor={theme === 'light' ? '#666666' : colors.textSecondary}
                value={search}
                onChangeText={handleSearch}
                autoCapitalize="none"
                autoCorrect={false}
                autoFocus={true}
              />
              {search.length > 0 && (
                <TouchableOpacity onPress={() => { setSearch(''); setFilteredContacts(contacts); }} style={[styles.clearButton, { marginLeft: scaleDimension(8), padding: scaleDimension(4), borderRadius: scaleDimension(8) }]}> 
                  <Ionicons name="close-circle" size={scaleDimension(20)} color={theme === 'light' ? '#666666' : colors.textSecondary} />
                </TouchableOpacity>
              )}
            </View>
            {loading ? (
              <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color={COLORS.primary} />
                <Text style={{ color: colors.textSecondary, marginTop: 12 }}>Loading contacts...</Text>
              </View>
            ) : (
              <FlatList
                data={filteredContacts}
                renderItem={renderSearchItem}
                keyExtractor={(item) => item.id}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.searchModalList}
                ListEmptyComponent={
                  <View style={[styles.searchEmptyState, { 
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
                    <View style={[styles.searchEmptyIcon, { 
                      backgroundColor: theme === 'light' ? 'rgba(147, 51, 234, 0.1)' : COLORS.primary + '15',
                      borderColor: theme === 'light' ? 'rgba(147, 51, 234, 0.2)' : COLORS.primary + '25',
                    }]}> 
                      <Ionicons name="search" size={32} color={COLORS.primary} />
                    </View>
                    <Text style={[styles.searchEmptyText, { color: theme === 'light' ? '#000000' : colors.textPrimary }]}> {search.length > 0 ? 'No contacts found' : 'Search your contacts'} </Text>
                    <Text style={[styles.searchEmptySubtext, { color: theme === 'light' ? '#666666' : colors.textSecondary }]}> {search.length > 0 ? 'Try a different search term' : 'Enter a name, phone number, or email to search'} </Text>
                  </View>
                }
              />
            )}
           
          </View>
        </View>
      </Modal>
    );
  }, [searchModalVisible, search, filteredContacts, handleSearch, renderSearchItem, contacts, theme, countryPickerContext, handleCountrySelect, loading]);

  // Add this new function after loadContacts
  const reloadContacts = useCallback(async () => {
    try {
      const { status } = await Contacts.requestPermissionsAsync();
      if (status === 'granted') {
        const { data } = await Contacts.getContactsAsync({
          fields: [Contacts.Fields.Name, Contacts.Fields.PhoneNumbers, Contacts.Fields.Emails],
        });

        const formattedContacts = data
          .filter(contact => contact.phoneNumbers?.length > 0)
          .map(contact => ({
            id: contact.id,
            name: contact.name,
            phone: contact.phoneNumbers[0].number.replace(/\s+/g, ''),
            email: contact.emails?.[0]?.email || null,
          }));

        setContacts(formattedContacts);
        setFilteredContacts(formattedContacts);
        return true;
      }
      return false;
    } catch (error) {
      console.error("Error reloading contacts:", error);
      return false;
    }
  }, []);

  // Update the handleSearchPress function
  const handleSearchPress = useCallback(async () => {
    try {
      // Check contact permissions
      const { status } = await Contacts.requestPermissionsAsync();
      
      if (status === 'granted') {
        // If permission granted, reload contacts and show search modal
        const success = await reloadContacts();
        if (success) {
          setSearchModalVisible(true);
          setSearch('');
          setFilteredContacts(contacts);
        } else {
          setCustomAlert({
            visible: true,
            title: "Error Loading Contacts",
            message: "Failed to load contacts. Please try again.",
            buttons: [
              {
                text: "OK",
                onPress: () => setCustomAlert(prev => ({ ...prev, visible: false }))
              }
            ]
          });
        }
      } else {
        // If permission denied, show custom alert
        setCustomAlert({
          visible: true,
          title: "Contacts Access Required",
          message: "To search your contacts, Twinle needs permission to access your device contacts. This helps you quickly find and connect with your contacts.",
          buttons: [
            {
              text: "Not Now",
              onPress: () => setCustomAlert(prev => ({ ...prev, visible: false }))
            },
            {
              text: "Open Settings",
              onPress: async () => {
                await Linking.openSettings();
                setCustomAlert(prev => ({ ...prev, visible: false }));
                // Check permission again after returning from settings
                const newStatus = await Contacts.requestPermissionsAsync();
                if (newStatus.status === 'granted') {
                  const success = await reloadContacts();
                  if (success) {
                    setSearchModalVisible(true);
                    setSearch('');
                    setFilteredContacts(contacts);
                  }
                }
              }
            }
          ]
        });
      }
    } catch (error) {
      console.error("Error checking contacts permission:", error);
      setCustomAlert({
        visible: true,
        title: "Error",
        message: "Failed to check contacts permission. Please try again.",
        buttons: [
          {
            text: "OK",
            onPress: () => setCustomAlert(prev => ({ ...prev, visible: false }))
          }
        ]
      });
    }
  }, [contacts, reloadContacts]);

  // Add this function to handle email editing
  const handleEditEmail = (contact) => {
    setEditingEmail(contact);
    setEditedEmail(contact.email || '');
    setEmailEditModalVisible(true);
  };

  // Add this function to handle saving edited email
  const handleSaveEmail = () => {
    if (!editedEmail.trim()) {
      setCustomAlert({
        visible: true,
        title: "Email Required",
        message: "Please enter an email address.",
        buttons: [
          {
            text: "OK",
            onPress: () => setCustomAlert(prev => ({ ...prev, visible: false }))
          }
        ]
      });
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(editedEmail.trim())) {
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

    const updatedContact = {
      ...editingEmail,
      email: editedEmail.trim()
    };

    const updatedContacts = tetheredContacts.map(contact =>
      contact.id === editingEmail.id ? updatedContact : contact
    );

    setTetheredContacts(updatedContacts);
    saveTetheredContacts(updatedContacts);
    setEmailEditModalVisible(false);
    setEditedEmail('');
    setEditingEmail(null);
  };

  // Add this function to render the email edit modal
  const renderEmailEditModal = useCallback(() => (
    <Modal
      visible={emailEditModalVisible}
      transparent={true}
      animationType="fade"
      onRequestClose={() => {
        setEmailEditModalVisible(false);
        setEditingEmail(null);
        setEditedEmail('');
      }}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalCard}>
          <Text style={styles.modalTitle}>
            {editingEmail?.email ? `Edit Email for ${editingEmail.name}` : `Add Email for ${editingEmail?.name || ''}`}
          </Text>
          <Text style={styles.modalSubtitle}>
            {editingEmail?.email ? 'Update the email address for this contact' : 'Please enter the email address'}
          </Text>
          
          <TextInput
            style={styles.modalInput}
            placeholder="Enter email address"
            value={editedEmail}
            onChangeText={setEditedEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            placeholderTextColor={COLORS.textSecondary}
          />

          <View style={styles.modalButtonRow}>
            <TouchableOpacity 
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => {
                setEmailEditModalVisible(false);
                setEditingEmail(null);
                setEditedEmail('');
              }}
            >
              <Text style={[styles.buttonText, { color: COLORS.textPrimary }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.modalButton, styles.confirmButton]}
              onPress={handleSaveEmail}
            >
              <Text style={styles.buttonText}>{editingEmail?.email ? 'Update Email' : 'Add Email'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  ), [emailEditModalVisible, editingEmail, editedEmail, handleSaveEmail]);

  const handleAddContact = useCallback((platform) => {
    const platformInfo = SOCIAL_PLATFORMS[platform];
    if (!platformInfo) return;

    const buttonStyles = {
      WhatsApp: { backgroundColor: '#25D366' },
      Telegram: { backgroundColor: '#0088CC' },
      Signal: { backgroundColor: '#3A76F0' }
    };

    setCustomAlert({
      visible: true,
      title: `Add ${platform} Contact`,
      message: `Enter the ${platform} username or phone number to add a new contact.`,
      buttons: [
        {
          text: 'Cancel',
          onPress: () => {},
          style: styles.customAlertCancel
        },
        {
          text: 'Add',
          onPress: () => {
            // Handle adding contact
          },
          style: [styles.customAlertConfirm, buttonStyles[platform]]
        }
      ]
    });
  }, []);

 

  return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme === 'light' ? '#e6e4ff' : colors.background }]}>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} backgroundColor={colors.primary} translucent={false} />
      <Header 
        title="Twinle"
        subtitle="Unified Contacts. Seamless Social Access."
        onSearchPress={() => setSearchModalVisible(true)}
        onMenuPress={() => navigation.navigate('Settings')}
      />
      
      {/* Tethered Contacts Section Header */}
          <View style={[styles.sectionHeader, { 
            backgroundColor: theme === 'light' ? '#e6e4ff' : colors.card,
            borderColor: theme === 'light' ? '#d1ceff' : colors.border,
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
            <View style={styles.sectionTitleContainer}>
              <View style={styles.titleRow}>
                <Ionicons name="heart" size={20} color={COLORS.primary} style={styles.heartIcon} />
                <Text style={[styles.sectionTitle, { color: theme === 'light' ? '#000000' : colors.textPrimary }]}>My Twinles</Text>
              </View>
              <Text style={[styles.sectionSubtitle, { color: theme === 'light' ? '#666666' : colors.textSecondary }]}>{combinedContacts.length} contacts</Text>
            </View>
            <View style={styles.sectionButtons}>
              <TouchableOpacity 
                onPress={handleSearchPress}
                style={[styles.iconButton, { 
                  backgroundColor: COLORS.primary + '20',
                  borderColor: COLORS.primary + '30',
                  backdropFilter: 'blur(10px)',
                }]}
              >
                <Ionicons name="search" size={24} color={COLORS.primary} />
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={() => setShowShortcutsModal(true)}
                style={[styles.iconButton, { 
                  backgroundColor: COLORS.primary + '20',
                  borderColor: COLORS.primary + '30',
                  backdropFilter: 'blur(10px)',
                }]}
              >
                <Ionicons name="apps" size={24} color={COLORS.primary} />
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={handleAddManualContact}
                style={[styles.addButton, { 
                  backgroundColor: theme === 'light' ? 'rgba(147, 51, 234, 0.15)' : COLORS.primary + '20',
                  borderColor: theme === 'light' ? 'rgba(147, 51, 234, 0.25)' : COLORS.primary + '30',
                  backdropFilter: 'blur(10px)',
                }]}
              >
                <View style={[styles.addButtonInner, { 
                  backgroundColor: theme === 'light' ? 'rgba(255, 255, 255, 0.95)' : colors.card,
                  borderColor: theme === 'light' ? 'rgba(229, 229, 234, 0.95)' : colors.border,
                  backdropFilter: theme === 'light' ? 'blur(10px)' : 'none',
                }]}>
                  <Ionicons name="person-add" size={24} color={COLORS.primary} />
                </View>
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={handleSortPress}
                style={[styles.iconButton, { 
                  backgroundColor: theme === 'light' ? 'rgba(147, 51, 234, 0.1)' : COLORS.primary + '20',
                  borderColor: theme === 'light' ? 'rgba(147, 51, 234, 0.2)' : COLORS.primary + '30',
                  backdropFilter: 'blur(10px)',
                  padding: 8,
                  borderRadius: 12,
                  borderWidth: 1,
                  shadowColor: theme === 'light' ? 'rgba(147, 51, 234, 0.2)' : '#000',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: theme === 'light' ? 0.1 : 0.2,
                  shadowRadius: 4,
                  elevation: 2
                }]}
              >
                <Ionicons name="funnel" size={20} color={COLORS.primary} />
              </TouchableOpacity>
            </View>
          </View>
          
        {/* Main Content */}
        <View style={[styles.mainContent, { 
          flex: 1,
          paddingBottom: scaleDimension(60) + insets.bottom // Scale the padding and add safe area inset
        }]}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={COLORS.primary} />
              <Text style={styles.loadingText}>Loading your contacts...</Text>
            </View>
          ) : (
            <FlatList
              data={combinedContacts}
              renderItem={renderTetheredItem}
              keyExtractor={(item) => item.id}
              getItemLayout={getItemLayout}
              removeClippedSubviews={true}
              maxToRenderPerBatch={10}
              windowSize={5}
              initialNumToRender={10}
              contentContainerStyle={styles.contactsList}
              showsVerticalScrollIndicator={false}
              ListHeaderComponent={
                <>
                  {/* Search Results Dropdown */}
                  {showDropdown && filteredContacts.length > 0 && (
                    <View style={styles.dropdownContainer}>
                      <FlatList
                        data={filteredContacts}
                        renderItem={renderSearchItem}
                        keyExtractor={(item) => item.id}
                        keyboardShouldPersistTaps="handled"
                      />
                    </View>
                  )}

                  {combinedContacts.length === 0 && (
            <View style={[styles.emptyState, { 
              backgroundColor: theme === 'light' ? 'rgba(147, 51, 234, 0.05)' : colors.card,
              borderColor: theme === 'light' ? 'rgba(147, 51, 234, 0.15)' : colors.border,
              borderRadius: scaleDimension(24),
              padding: scaleDimension(32),
              margin: scaleDimension(24),
              alignItems: 'center',
              justifyContent: 'center',
              shadowColor: theme === 'light' ? 'rgba(147, 51, 234, 0.2)' : '#000',
              shadowOffset: { width: 0, height: scaleDimension(4) },
              shadowOpacity: 0.15,
              shadowRadius: scaleDimension(12),
              elevation: 4,
              width: '90%',
              alignSelf: 'center',
              maxWidth: scaleDimension(480),
            }]}> 
              <View style={[styles.appLogo, { 
                backgroundColor: theme === 'light' ? 'rgba(147, 51, 234, 0.1)' : COLORS.primary + '15',
                borderColor: theme === 'light' ? 'rgba(147, 51, 234, 0.2)' : COLORS.primary + '25',
                borderRadius: scaleDimension(32),
                width: scaleDimension(64),
                height: scaleDimension(64),
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: scaleDimension(16),
              }]}> 
                <Ionicons name="people-outline" size={scaleDimension(48)} color={COLORS.primary} />
              </View>
              <Text style={[getTextStyle('h2', '700'), { color: theme === 'light' ? '#000000' : colors.textPrimary, marginBottom: scaleDimension(8), textAlign: 'center' }]}>No twinled contacts yet</Text>
              <Text style={[getTextStyle('bodyLarge'), { color: theme === 'light' ? '#666666' : colors.textSecondary, marginBottom: scaleDimension(16), textAlign: 'center' }]}>Search contacts to twinle them</Text>
              <View style={[styles.appInfoContainer, { 
                backgroundColor: theme === 'light' ? 'rgba(147, 51, 234, 0.05)' : colors.card,
                borderColor: theme === 'light' ? 'rgba(147, 51, 234, 0.15)' : colors.border,
                borderRadius: scaleDimension(20),
                padding: scaleDimension(20),
                marginTop: scaleDimension(12),
                alignItems: 'center',
                width: '100%',
                maxWidth: scaleDimension(400),
                alignSelf: 'center',
              }]}> 
                <View style={[styles.appLogoContainer, { marginBottom: scaleDimension(8) }]}> 
                  <View style={[styles.appLogo, { 
                    backgroundColor: theme === 'light' ? 'rgba(108, 99, 255, 0.12)' : COLORS.primary + '15',
                    borderColor: theme === 'light' ? 'rgba(108, 99, 255, 0.2)' : COLORS.primary + '25',
                    borderRadius: scaleDimension(24),
                    width: scaleDimension(48),
                    height: scaleDimension(48),
                    alignItems: 'center',
                    justifyContent: 'center',
                  }]}> 
                    <Ionicons name="heart" size={scaleDimension(40)} color={COLORS.primary} />
                  </View>
                </View>
                <Text style={[getTextStyle('h3', '700'), { color: theme === 'light' ? '#000000' : colors.textPrimary, marginBottom: scaleDimension(4), textAlign: 'center' }]}>Welcome to Twinle!</Text>
                <Text style={[getTextStyle('bodyLarge'), { color: theme === 'light' ? '#666666' : colors.textSecondary, marginBottom: scaleDimension(16), textAlign: 'center' }]}>Connect with friends and family seamlessly across platforms</Text>
                <TouchableOpacity style={[styles.getStartedButton, { 
                  backgroundColor: theme === 'light' ? 'rgba(108, 99, 255, 0.1)' : COLORS.primary,
                  borderColor: theme === 'light' ? 'rgba(108, 99, 255, 0.2)' : COLORS.primary,
                  borderRadius: scaleDimension(16),
                  paddingVertical: scaleDimension(12),
                  paddingHorizontal: scaleDimension(24),
                  flexDirection: 'row',
                  alignItems: 'center',
                  alignSelf: 'center',
                }]} onPress={handleSearchPress}>
                  <Text style={[getTextStyle('bodyLarge', '700'), { color: theme === 'light' ? COLORS.primary : '#FFFFFF', marginRight: scaleDimension(8) }]}>Get Started</Text>
                  <Ionicons name="arrow-forward" size={scaleDimension(20)} color={theme === 'light' ? COLORS.primary : '#FFFFFF'} />
                </TouchableOpacity>
              </View>
            </View>
                  )}
                </>
              }
            />
          )}
        </View>

        {/* Modals */}
        {renderSocialModal()}
        {renderManualContactModal()}
        {renderEditModal()}
        <SocialLinkModal
          visible={socialLinkModalVisible}
          selectedContact={selectedContact}
          selectedPlatform={selectedPlatform}
          onClose={() => setSocialLinkModalVisible(false)}
          onConfirm={() => {
            if (!selectedContact.phone) {
              setSocialLinkModalVisible(false);
              setEditingContact(selectedContact);
            } else {
              const formattedPhone = formatPhoneNumber(selectedContact.phone, selectedContact.countryCode || 'IN');
              if (!formattedPhone) {
                Alert.alert('Error', 'Invalid phone number format');
                return;
              }
              
              const socialLink = SOCIAL_PLATFORMS[selectedPlatform].autoLink(formattedPhone);
              
              const updatedTetheredContacts = tetheredContacts.map(item => 
                item.id === selectedContact.id 
                  ? {
                      ...item, 
                      socialLinks: {
                        ...item.socialLinks,
                        [selectedPlatform]: socialLink
                      }
                    }
                  : item
              );
              
              const updatedPinnedContacts = pinnedContacts.map(item => 
                item.id === selectedContact.id 
                  ? {
                      ...item, 
                      socialLinks: {
                        ...item.socialLinks,
                        [selectedPlatform]: socialLink
                      }
                    }
                  : item
              );
              
              setTetheredContacts(updatedTetheredContacts);
              setPinnedContacts(updatedPinnedContacts);
              saveTetheredContacts(updatedTetheredContacts, updatedPinnedContacts);
            }
            setSocialLinkModalVisible(false);
          }}
        />
        <AppShortcutsModal
          visible={showShortcutsModal}
          onClose={() => setShowShortcutsModal(false)}
          onSelectApp={handleAppSelect}
        />
        {renderCustomAlert()}

        {/* Phone Edit Modal */}
        {renderPhoneEditModal()}

        {/* Add the search modal */}
        {renderSearchModal()}
        {renderEmailEditModal()}

        {/* Single Country Picker Modal for all contexts */}
        <CountryPickerModal
          visible={countryPickerContext !== null}
          onSelect={handleCountrySelect}
          onClose={() => setCountryPickerContext(null)}
          theme={theme}
        />
 
        <View style={[styles.bannerContainer, { 
          position: 'absolute',
          bottom: insets.bottom,
          left: 0,
          right: 0,
          backgroundColor: theme === 'light' ? '#e6e4ff' : colors.card,
          borderColor: theme === 'light' ? '#d1ceff' : colors.border,
          borderTopWidth: 1,
          paddingVertical: scaleDimension(8),
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          height: scaleDimension(60), // Fixed height for banner
        }]}>
          <BannerAd
            unitId={__DEV__ ? TestIds.BANNER : 'ca-app-pub-9861697775760206/2527237161'}
            size={BannerAdSize.BANNER}
            onAdFailedToLoad={(error) => {
              console.error('Ad failed to load:', error);
            }}
            onAdLoaded={() => {
              console.log('Ad loaded successfully');
            }}
            requestOptions={{
              requestNonPersonalizedAdsOnly: true,
            }}
          /> 
        </View> 
      </SafeAreaView>
  );
}

// Add these styles at the end of the file, before the export
 