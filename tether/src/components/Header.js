import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from './constants';
import { useNavigation } from '@react-navigation/native';
import { getTextStyle, scaleDimension } from '../utils/textScaling';

const Header = ({ tetheredContacts, pinnedContacts, socialPlatforms }) => {
  const navigation = useNavigation();

  const handleSettingsPress = () => {
    navigation.navigate('Settings');
  };

  return (
    <View style={styles.header}>
      <View style={styles.headerContent}>
        <View style={styles.titleContainer}>
          <Text style={styles.appTitle}>Twinle</Text>
          <Text style={styles.appSubtitle}>Unified Contacts. Seamless Social Access.</Text>
        </View>
        <TouchableOpacity onPress={handleSettingsPress} style={styles.iconButton}>
          <Ionicons name="settings-outline" size={scaleDimension(24)} color={COLORS.textLight} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingTop: scaleDimension(16),
    paddingBottom: scaleDimension(30),
    paddingHorizontal: scaleDimension(20),
    backgroundColor: COLORS.primary,
    borderBottomLeftRadius: scaleDimension(30),
    borderBottomRightRadius: scaleDimension(30),
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: scaleDimension(20),
    marginBottom: scaleDimension(24),
  },
  titleContainer: {
    flex: 1,
    marginTop: scaleDimension(10),
  },
  appTitle: {
    ...getTextStyle('h1', '700', COLORS.textLight),
    letterSpacing: 0.5,
    marginBottom: scaleDimension(4),
  },
  appSubtitle: {
    ...getTextStyle('bodyLarge', 'normal', 'rgba(255, 255, 255, 0.8)'),
    marginTop: scaleDimension(4),
  },
  iconButton: {
    padding: scaleDimension(8),
    borderRadius: scaleDimension(20),
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginTop: scaleDimension(10),
  }
});

export default Header; 