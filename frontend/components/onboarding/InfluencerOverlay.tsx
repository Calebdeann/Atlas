import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  StyleSheet,
  Text,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';

const DEV_TOGGLE_DELAY = 1000; // 1 second for dev toggle
const INFLUENCER_DELAY = 2500; // 2.5 seconds for influencer modal

interface InfluencerOverlayProps {
  onInfluencerSuccess?: () => void;
  onDevToggle?: () => void;
}

export const InfluencerOverlay: React.FC<InfluencerOverlayProps> = ({ onInfluencerSuccess, onDevToggle }) => {
  const [showInfluencerModal, setShowInfluencerModal] = useState(false);
  const [influencerCode, setInfluencerCode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const pressStartTime = useRef<number | null>(null);
  const devToggleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const influencerTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const devToggleFired = useRef(false);
  const influencerFired = useRef(false);

  const clearTimers = useCallback(() => {
    if (devToggleTimer.current) {
      clearTimeout(devToggleTimer.current);
      devToggleTimer.current = null;
    }
    if (influencerTimer.current) {
      clearTimeout(influencerTimer.current);
      influencerTimer.current = null;
    }
  }, []);

  const handlePressIn = useCallback(() => {
    pressStartTime.current = Date.now();
    devToggleFired.current = false;
    influencerFired.current = false;

    // Dev toggle after 2 seconds (only in __DEV__)
    if (__DEV__ && onDevToggle) {
      devToggleTimer.current = setTimeout(() => {
        console.log('[InfluencerOverlay] Dev toggle triggered');
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        onDevToggle();
        devToggleFired.current = true;
      }, DEV_TOGGLE_DELAY);
    }

    // Influencer modal after 5 seconds
    influencerTimer.current = setTimeout(() => {
      console.log('[InfluencerOverlay] Influencer modal triggered');
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      setShowInfluencerModal(true);
      influencerFired.current = true;
    }, INFLUENCER_DELAY);
  }, [onDevToggle]);

  const handlePressOut = useCallback(() => {
    clearTimers();
    pressStartTime.current = null;
  }, [clearTimers]);

  const handleInfluencerCodeSubmit = async () => {
    if (isSubmitting) return;

    setIsSubmitting(true);

    try {
      // Hardcoded valid codes
      const validCodes = ['SMOKELESS25', 'INFLUENCER', 'MARKETING', 'DEMO123'];

      if (validCodes.includes(influencerCode.toUpperCase().trim())) {
        // Set influencer mode for 14 days
        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + 14);

        await AsyncStorage.setItem('influencer_mode', JSON.stringify({
          active: true,
          expiry: expiryDate.toISOString(),
          code: influencerCode.toUpperCase().trim()
        }));

        console.log('[InfluencerOverlay] Influencer mode activated:', influencerCode.toUpperCase().trim());

        Alert.alert('Success!', 'Influencer access granted for 14 days', [
          {
            text: 'OK',
            onPress: () => {
              setShowInfluencerModal(false);
              setInfluencerCode('');
              onInfluencerSuccess?.();
            }
          }
        ]);
      } else {
        Alert.alert('Invalid Code', 'Please check your code and try again');
      }
    } catch (error) {
      console.error('[InfluencerOverlay] Error activating influencer mode:', error);
      Alert.alert('Error', 'Failed to activate influencer mode');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* Hidden trigger - tiered hold: 1s for dev toggle, 2.5s for influencer */}
      <TouchableOpacity
        style={styles.hiddenTrigger}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
      />

      <Modal
        visible={showInfluencerModal}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setShowInfluencerModal(false);
          setInfluencerCode('');
        }}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => {
            setShowInfluencerModal(false);
            setInfluencerCode('');
          }}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.keyboardAvoid}
          >
            <TouchableOpacity
              activeOpacity={1}
              onPress={(e) => e.stopPropagation()}
            >
              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>Enter Influencer Code</Text>
                <Text style={styles.modalSubtitle}>This will grant you 14 days of free access</Text>

                <TextInput
                  style={styles.input}
                  placeholder="Enter code..."
                  placeholderTextColor="rgba(255, 255, 255, 0.5)"
                  value={influencerCode}
                  onChangeText={setInfluencerCode}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  autoFocus
                />

                <TouchableOpacity
                  style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
                  onPress={handleInfluencerCodeSubmit}
                  disabled={isSubmitting || !influencerCode.trim()}
                >
                  <Text style={styles.submitButtonText}>
                    {isSubmitting ? 'Activating...' : 'Activate'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => {
                    setShowInfluencerModal(false);
                    setInfluencerCode('');
                  }}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          </KeyboardAvoidingView>
        </TouchableOpacity>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  hiddenTrigger: {
    position: 'absolute',
    top: 20,
    right: 20,
    width: 70,
    height: 70,
    backgroundColor: 'transparent',
    zIndex: 99999,
    elevation: 99999, // Android
  },
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  keyboardAvoid: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 24,
    width: 320,
    maxWidth: '90%',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 8,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.6)',
    marginBottom: 24,
    textAlign: 'center',
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#ffffff',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  submitButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    padding: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 14,
  },
});
