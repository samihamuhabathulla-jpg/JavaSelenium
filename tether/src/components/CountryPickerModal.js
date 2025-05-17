import React from 'react';
import { View, Modal, Platform } from 'react-native';
import { CountryPicker } from 'react-native-country-codes-picker';
import { useTheme } from '../context/ThemeContext';
import { COLORS, LIGHT_COLORS } from './constants';

const CountryPickerModal = ({
  visible,
  onSelect,
  onClose,
  theme,
  containerStyle,
}) => {
  const colors = theme === 'light' ? LIGHT_COLORS : COLORS;

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={[styles.modalOverlay, { backgroundColor: theme === 'light' ? 'rgba(0, 0, 0, 0.5)' : colors.modalBg }]}>
        <View style={[styles.modalCard, { 
          backgroundColor: theme === 'light' ? '#e6e4ff' : colors.card,
          borderColor: theme === 'light' ? '#d1ceff' : colors.border,
          ...containerStyle
        }]}>
          <CountryPicker
            show={visible}
            pickerButtonOnPress={onSelect}
            withFilter={true}
            withFlag={true}
            withEmoji={true}
            withCallingCode={true}
            withAlphaFilter={true}
            withSearchBar={true}
            containerConfig={{
              showFlag: true,
              showCallingCode: true,
              showCountryName: true,
              callingCodeTextStyle: {
                color: theme === 'light' ? '#666666' : '#AEAEB2',
                fontSize: 14,
              },
              countryNameTextStyle: {
                color: theme === 'light' ? '#666666' : '#AEAEB2',
                fontSize: 14,
              },
              countryButtonStyle: {
                backgroundColor: theme === 'light' ? '#d1ceff' : colors.background,
              },
            }}
            searchConfig={{
              showIcon: true,
              placeholder: 'Search country or code',
              searchStyle: {
                borderRadius: 8,
                backgroundColor: theme === 'light' ? '#d1ceff' : colors.background,
                borderColor: theme === 'light' ? '#d1ceff' : colors.border,
                borderWidth: 1,
                marginHorizontal: 16,
                marginTop: 8,
                paddingHorizontal: 12,
                height: 40,
                color: theme === 'light' ? '#000000' : colors.textPrimary,
              }
            }}
            theme={{
              backgroundColor: theme === 'light' ? '#e6e4ff' : colors.background,
              fontSize: 16,
              fontFamily: Platform.select({ ios: 'System', android: 'Roboto' }),
              activeOpacity: 0.7,
              itemHeight: 48,
              flagSize: 24,
              onBackgroundTextColor: theme === 'light' ? '#666666' : '#AEAEB2',
              textColor: theme === 'light' ? '#000000' : colors.textPrimary,
              selectedTextColor: colors.primary,
              primaryColor: colors.primary,
              separatorColor: theme === 'light' ? '#d1ceff' : colors.border,
              fontWeight: 'normal',
            }}
            onBackdropPress={onClose}
            style={{
              modal: {
                height: '50%',
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                backgroundColor: theme === 'light' ? '#e6e4ff' : colors.background,
                borderTopLeftRadius: 16,
                borderTopRightRadius: 16,
                padding: 16,
                borderWidth: 1,
                borderColor: theme === 'light' ? '#d1ceff' : colors.border,
              },
              textInput: {
                height: 40,
                backgroundColor: theme === 'light' ? '#d1ceff' : colors.background,
                borderRadius: 8,
                paddingHorizontal: 12,
                color: theme === 'light' ? '#000000' : colors.textPrimary,
                borderColor: theme === 'light' ? '#d1ceff' : colors.border,
                borderWidth: 1,
              },
              listView: {
                backgroundColor: theme === 'light' ? '#e6e4ff' : colors.background,
              },
              countryButtonStyles: {
                backgroundColor: theme === 'light' ? '#d1ceff' : colors.background,
              },
              countryItemContainer: {
                backgroundColor: theme === 'light' ? '#e6e4ff' : colors.background,
              },
              itemsList: {
                backgroundColor: theme === 'light' ? '#e6e4ff' : colors.background,
              },
              countryItem: {
                backgroundColor: theme === 'light' ? '#d1ceff' : colors.background,
                borderColor: theme === 'light' ? '#d1ceff' : colors.border,
              },
              countryName: {
                color: theme === 'light' ? '#000000' : '#AEAEB2',
              },
              dialCode: {
                color: theme === 'light' ? '#000000' : '#AEAEB2',
              },
            }}
          />
        </View>
      </View>
    </Modal>
  );
};

const styles = {
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCard: {
    width: '100%',
    height: '100%',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 16,
  },
};

export default CountryPickerModal; 