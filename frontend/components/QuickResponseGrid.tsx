import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { theme } from '@/constants/theme';

interface QuickResponse {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  message: string;
  color: string;
}

const QUICK_RESPONSES: QuickResponse[] = [
  {
    id: '1',
    icon: 'people',
    title: 'Social Trigger',
    message: "I'm around people smoking and it's triggering intense cravings. I need help resisting right now.",
    color: '#F59E0B',
  },
  {
    id: '2',
    icon: 'thunderstorm',
    title: 'Stress/Anxiety',
    message: "I'm feeling really stressed and anxious. All I can think about is smoking to calm down.",
    color: '#E85555',
  },
  {
    id: '3',
    icon: 'body',
    title: 'Physical Withdrawal',
    message: "The physical withdrawal symptoms are unbearable right now. I need support to push through.",
    color: '#8B5CF6',
  },
  {
    id: '4',
    icon: 'time',
    title: 'Habit Trigger',
    message: "I'm in a situation where I'd normally smoke (after eating, coffee, etc.) and the urge is overwhelming.",
    color: '#3B82F6',
  },
];

interface QuickResponseGridProps {
  onSelectResponse: (message: string) => void;
  onSwitchToTyping: () => void;
  disabled?: boolean;
}

export function QuickResponseGrid({ onSelectResponse, onSwitchToTyping, disabled }: QuickResponseGridProps) {
  const handlePress = (message: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onSelectResponse(message);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>Quick Messages</Text>
        <TouchableOpacity
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onSwitchToTyping();
          }}
          style={styles.switchButton}
        >
          <Ionicons name="create-outline" size={18} color="#6B7280" />
          <Text style={styles.switchText}>Type instead</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.grid}>
        {QUICK_RESPONSES.map((response) => (
          <TouchableOpacity
            key={response.id}
            style={[styles.card, disabled && styles.cardDisabled]}
            onPress={() => handlePress(response.message)}
            disabled={disabled}
            activeOpacity={0.7}
          >
            <View style={[styles.iconContainer, { backgroundColor: response.color }]}>
              <Ionicons name={response.icon} size={20} color="#FFFFFF" />
            </View>
            <Text style={styles.cardTitle}>{response.title}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 4,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  headerText: {
    fontSize: 14,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: '#6B7280',
  },
  switchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
  },
  switchText: {
    fontSize: 13,
    fontFamily: theme.typography.fontFamilyMedium,
    color: '#6B7280',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  card: {
    width: '48.5%',
    aspectRatio: 1.6,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 14,
    paddingTop: 0,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
  },
  cardDisabled: {
    opacity: 0.5,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  cardTitle: {
    fontSize: 13,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: '#1A2332',
    textAlign: 'center',
  },
});
