import React, { useEffect, useState, useCallback } from 'react';
import { StyleSheet, ScrollView, View, Text, TouchableOpacity, Alert, RefreshControl, Image, ActivityIndicator, Linking } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SafeAreaView from '@/components/SafeAreaView';
import { Ionicons } from '@expo/vector-icons';
import { theme, brandColors } from '@/constants/theme';
import { useOnboarding } from '@/contexts/OnboardingContext';
import { SmokelessCard, CARD_GRADIENTS } from '@/components/onboarding/SmokelessCard';
import { supabase } from '@/lib/supabase';
import { useTimerStats } from '@/hooks/useTimer';
import * as ImagePicker from 'expo-image-picker';
import { uploadProfilePicture, getProfile, deleteAccount } from '@/lib/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import * as WebBrowser from 'expo-web-browser';
import Constants from 'expo-constants';
import * as Updates from 'expo-updates';

const GRADIENT_KEYS = Object.keys(CARD_GRADIENTS) as Array<keyof typeof CARD_GRADIENTS>;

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

export default function ProfileScreen() {
  const { resetOnboarding } = useOnboarding();
  const { data: timerData, refetch } = useTimerStats();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [profilePictureUrl, setProfilePictureUrl] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const queryClient = useQueryClient();

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUserEmail(session?.user?.email ?? null);
      setUserId(session?.user?.id ?? null);
    });

    // Fetch profile picture from API
    const fetchProfilePicture = async () => {
      try {
        const { user } = await getProfile();
        if (user?.profilePictureUrl) {
          setProfilePictureUrl(user.profilePictureUrl);
        }
      } catch (error) {
        console.error('Error fetching profile picture:', error);
      }
    };

    fetchProfilePicture();
  }, []);

  const uploadMutation = useMutation({
    mutationFn: uploadProfilePicture,
    onSuccess: async (data) => {
      setProfilePictureUrl(data.url);
      // Force refetch community posts to show new profile picture
      await queryClient.invalidateQueries({ queryKey: ['communityPosts'] });
      await queryClient.refetchQueries({ queryKey: ['communityPosts'] });
      await queryClient.invalidateQueries({ queryKey: ['userProfile'] });
      Alert.alert('Success', 'Profile picture updated successfully!');
    },
    onError: (error: Error) => {
      Alert.alert('Error', error.message || 'Failed to upload profile picture');
    },
  });

  const handleSelectProfilePicture = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      // Request permissions
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Please allow access to your photo library to upload a profile picture.');
        return;
      }

      // Launch image picker with editing enabled
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        uploadMutation.mutate(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error selecting profile picture:', error);
      Alert.alert('Error', 'Failed to open photo library. Please try again.');
    }
  };

  const quitDate = timerData?.stats?.currentStreakStart
    ? new Date(timerData.stats.currentStreakStart)
    : new Date();
  const yearsReclaimed = timerData?.stats?.lifeYearsRegained ?? 0;
  const cardStyle = userId ? getCardStyleFromUserId(userId) : { gradientColors: CARD_GRADIENTS.slate, textureVariant: 1 as const };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.removeItem('influencer_mode');
            await supabase.auth.signOut();
            await resetOnboarding();
          },
        },
      ]
    );
  };

  const handleContactUs = async () => {
    try {
      await Linking.openURL('mailto:team@getsmokeless.com');
    } catch (error) {
      Alert.alert('Error', 'Could not open email client');
    }
  };

  const handleOpenPrivacyPolicy = async () => {
    try {
      await WebBrowser.openBrowserAsync('https://smokelessprivacypolicy.carrd.co/');
    } catch (error) {
      Alert.alert('Error', 'Could not open privacy policy');
    }
  };

  const handleOpenTerms = async () => {
    try {
      await WebBrowser.openBrowserAsync('https://smokelesstermsandconditions.carrd.co/');
    } catch (error) {
      Alert.alert('Error', 'Could not open terms and conditions');
    }
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'Are you sure you want to delete your account? This action cannot be undone and all your data will be permanently deleted.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Confirm Deletion',
              'This is your last chance. Confirm deletion.',
              [
                {
                  text: 'Cancel',
                  style: 'cancel',
                },
                {
                  text: 'Delete Forever',
                  style: 'destructive',
                  onPress: async () => {
                    try {
                      await deleteAccount();
                      await AsyncStorage.removeItem('influencer_mode');
                      await supabase.auth.signOut();
                      await resetOnboarding();
                    } catch (error: any) {
                      Alert.alert('Error', error.message || 'Failed to delete account');
                    }
                  },
                },
              ]
            );
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
          style={styles.container}
          contentContainerStyle={styles.contentContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={brandColors.primary} />
          }
        >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.headerTitle}>Profile</Text>
            {userEmail && (
              <Text style={styles.emailText}>{userEmail}</Text>
            )}
          </View>
          <TouchableOpacity
            style={styles.profilePictureContainer}
            onPress={handleSelectProfilePicture}
            disabled={uploadMutation.isPending}
          >
            {uploadMutation.isPending ? (
              <View style={styles.profilePicturePlaceholder}>
                <ActivityIndicator size="small" color={brandColors.primary} />
              </View>
            ) : profilePictureUrl ? (
              <Image
                source={{ uri: profilePictureUrl }}
                style={styles.profilePicture}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.profilePicturePlaceholder}>
                <Ionicons name="person" size={32} color={brandColors.textSecondary} />
              </View>
            )}
            <View style={styles.editBadge}>
              <Ionicons name="camera" size={14} color={brandColors.white} />
            </View>
          </TouchableOpacity>
        </View>

        {/* Smokeless Card */}
        <View style={styles.cardContainer}>
          <SmokelessCard
            data={{
              name: userEmail?.split('@')[0] ?? 'User',
              quitDate: quitDate,
              yearsReclaimed: yearsReclaimed,
              achievementCount: 0,
              gradientColors: cardStyle.gradientColors,
              textureVariant: cardStyle.textureVariant,
            }}
          />
        </View>

        {/* Support Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>

          <TouchableOpacity style={styles.settingItem} onPress={handleContactUs}>
            <View style={[styles.settingIcon, { backgroundColor: brandColors.background }]}>
              <Ionicons name="chatbubbles" size={24} color={brandColors.secondary} />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Contact Us</Text>
              <Text style={styles.settingSubtitle}>team@getsmokeless.com</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color={brandColors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>

          <TouchableOpacity style={styles.settingItem} onPress={handleOpenTerms}>
            <View style={[styles.settingIcon, { backgroundColor: brandColors.background }]}>
              <Ionicons name="document-text" size={24} color={brandColors.primary} />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Terms of Service</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color={brandColors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem} onPress={handleOpenPrivacyPolicy}>
            <View style={[styles.settingIcon, { backgroundColor: brandColors.background }]}>
              <Ionicons name="shield-checkmark" size={24} color={brandColors.primary} />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Privacy Policy</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color={brandColors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.settingItem}
            onLongPress={() => {
              const updateId = Updates.updateId || 'embedded';
              const channel = Updates.channel || 'unknown';
              Alert.alert(
                'Update Info',
                `Version: ${Constants.expoConfig?.version || '?'}\nRuntime: ${Updates.runtimeVersion || '?'}\nChannel: ${channel}\nUpdate ID: ${updateId}`
              );
            }}
          >
            <View style={[styles.settingIcon, { backgroundColor: brandColors.background }]}>
              <Ionicons name="information-circle" size={24} color={brandColors.textSecondary} />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>App Version</Text>
              <Text style={styles.settingSubtitle}>{Constants.expoConfig?.version || '1.0.0'}</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Account Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>

          <TouchableOpacity style={styles.settingItem} onPress={handleLogout}>
            <View style={[styles.settingIcon, { backgroundColor: brandColors.background }]}>
              <Ionicons name="log-out-outline" size={24} color={theme.common.error} />
            </View>
            <View style={styles.settingContent}>
              <Text style={[styles.settingTitle, { color: theme.common.error }]}>Logout</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color={theme.common.error} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem} onPress={handleDeleteAccount}>
            <View style={[styles.settingIcon, { backgroundColor: brandColors.background }]}>
              <Ionicons name="trash-outline" size={24} color={theme.common.error} />
            </View>
            <View style={styles.settingContent}>
              <Text style={[styles.settingTitle, { color: theme.common.error }]}>Delete Account</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color={theme.common.error} />
          </TouchableOpacity>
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
  container: {
    flex: 1,
    backgroundColor: brandColors.background,
  },
  contentContainer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 32,
    fontFamily: theme.typography.fontFamilyBold,
    fontWeight: '600',
    color: brandColors.text,
  },
  emailText: {
    fontSize: 14,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.textSecondary,
    marginTop: 4,
  },
  profilePictureContainer: {
    position: 'relative',
  },
  profilePicture: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: brandColors.border,
  },
  profilePicturePlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: brandColors.white,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: brandColors.border,
  },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: brandColors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: brandColors.background,
  },
  cardContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
    marginBottom: 12,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: brandColors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: brandColors.border,
    shadowColor: brandColors.border,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  settingIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 14,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.textSecondary,
  },
});
