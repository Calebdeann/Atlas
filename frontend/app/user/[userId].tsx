import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ActivityIndicator, ScrollView } from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { theme, brandColors } from '@/constants/theme';
import { getUserProfile } from '@/lib/api';
import { SmokelessCard, CARD_GRADIENTS } from '@/components/onboarding/SmokelessCard';

const AVATAR_COLORS = ['#E9D5FF', '#FEF4D1', '#EAF3F7', '#FECACA', '#D1FAE5', '#FED7AA'];
const GRADIENT_KEYS = Object.keys(CARD_GRADIENTS) as Array<keyof typeof CARD_GRADIENTS>;

function getAvatarColor(userId: string): string {
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = userId.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function getCardStyleFromUserId(userId: string): {
  gradientColors: readonly [string, string, string];
  textureVariant: 1 | 2 | 3 | 4 | 5;
} {
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = userId.charCodeAt(i) + ((hash << 5) - hash);
  }

  const gradientIndex = Math.abs(hash) % GRADIENT_KEYS.length;
  const textureIndex = (Math.abs(hash >> 8) % 5) + 1;

  return {
    gradientColors: CARD_GRADIENTS[GRADIENT_KEYS[gradientIndex]],
    textureVariant: textureIndex as 1 | 2 | 3 | 4 | 5,
  };
}

export default function UserProfileScreen() {
  const router = useRouter();
  const { userId } = useLocalSearchParams<{ userId: string }>();

  const { data, isLoading } = useQuery({
    queryKey: ['userProfile', userId],
    queryFn: () => getUserProfile(userId!),
    enabled: !!userId,
  });

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={brandColors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (!data) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>User not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const quitDate = data.quitDate ? new Date(data.quitDate) : new Date();
  const yearsReclaimed = data.daysSmokeFree / 365;
  const cardStyle = getCardStyleFromUserId(data.user.id);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <TouchableOpacity onPress={handleBack} style={styles.backButton}>
        <Ionicons name="chevron-back" size={28} color={brandColors.text} />
      </TouchableOpacity>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {/* User Header */}
        <View style={styles.userHeader}>
          {data.user.profilePictureUrl ? (
            <Image
              source={{ uri: data.user.profilePictureUrl }}
              style={styles.userAvatar}
              contentFit="cover"
              cachePolicy="memory-disk"
              transition={0}
            />
          ) : (
            <View style={[styles.userAvatar, { backgroundColor: getAvatarColor(data.user.id) }]}>
              <Text style={styles.userInitial}>{data.user.username.charAt(0).toUpperCase()}</Text>
            </View>
          )}
          <Text style={styles.userName}>{data.user.username}</Text>
          <View style={styles.dayBadge}>
            <Text style={styles.dayBadgeText}>Day {data.daysSmokeFree}</Text>
          </View>
        </View>

        {/* Smokeless Card */}
        <View style={styles.cardContainer}>
          <SmokelessCard
            data={{
              name: data.user.username,
              quitDate: quitDate,
              yearsReclaimed: yearsReclaimed,
              achievementCount: 0,
              gradientColors: cardStyle.gradientColors,
              textureVariant: cardStyle.textureVariant,
            }}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: brandColors.background,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    top: 8,
    left: 8,
    zIndex: 10,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  errorText: {
    fontSize: 16,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.textSecondary,
    textAlign: 'center',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 40,
  },
  userHeader: {
    alignItems: 'center',
    paddingVertical: 32,
    backgroundColor: brandColors.white,
    marginBottom: 16,
  },
  userAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 2,
    borderColor: brandColors.border,
  },
  userInitial: {
    fontSize: 32,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
  },
  userName: {
    fontSize: 24,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
    marginBottom: 8,
  },
  dayBadge: {
    backgroundColor: brandColors.background,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: brandColors.border,
  },
  dayBadgeText: {
    fontSize: 14,
    fontFamily: theme.typography.fontFamilyMedium,
    color: brandColors.textSecondary,
  },
  cardContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
});
