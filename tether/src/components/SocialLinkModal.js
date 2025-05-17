import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import { COLORS, SOCIAL_PLATFORMS } from './constants';

const SocialLinkModal = ({
  visible,
  selectedContact,
  selectedPlatform,
  onClose,
  onConfirm,
}) => {
  if (!selectedContact || !selectedPlatform) return null;

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={[styles.modalCard, { width: '85%' }]}>
          <Text style={styles.modalTitle}>Add Social Link</Text>
          <Text style={styles.modalSubtitle}>
            {!selectedContact.phone ? (
              'Please add a phone number to this contact first.'
            ) : (
              `Do you want to add this contact to ${selectedPlatform === 'whatsapp' ? 'WhatsApp' : 'Telegram'}?\nPlease check the number before adding.`
            )}
          </Text>
          <View style={styles.modalButtonRow}>
            <TouchableOpacity 
              style={[styles.modalButton, styles.cancelButton]}
              onPress={onClose}
            >
              <Text style={[styles.buttonText, { color: COLORS.textSecondary }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[
                styles.modalButton, 
                styles.confirmButton,
                { backgroundColor: SOCIAL_PLATFORMS[selectedPlatform]?.color || COLORS.primary }
              ]}
              onPress={onConfirm}
            >
              <Text style={styles.buttonText}>
                {!selectedContact.phone ? 'Add Phone Number' : 'Add'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: COLORS.modalBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCard: {
    backgroundColor: COLORS.card,
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 16,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 16,
    textAlign: 'center',
  },
  modalButtonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: COLORS.card,
    marginRight: 8,
  },
  confirmButton: {
    backgroundColor: COLORS.primary,
    marginLeft: 8,
  },
  buttonText: {
    color: COLORS.textLight,
    fontWeight: '600',
    fontSize: 16,
  },
});

export default SocialLinkModal; 