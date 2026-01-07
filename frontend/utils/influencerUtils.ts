import AsyncStorage from '@react-native-async-storage/async-storage';

export interface InfluencerMode {
  active: boolean;
  expiry: string;
  code: string;
}

/**
 * Check if influencer mode is currently active and not expired
 * @returns true if influencer mode is active, false otherwise
 */
export const checkInfluencerMode = async (): Promise<boolean> => {
  try {
    const influencerModeData = await AsyncStorage.getItem('influencer_mode');

    if (!influencerModeData) {
      return false;
    }

    const { active, expiry }: InfluencerMode = JSON.parse(influencerModeData);
    const now = new Date();
    const expiryDate = new Date(expiry);

    // Check if active and not expired
    if (active && now < expiryDate) {
      console.log('[checkInfluencerMode] Influencer mode is active until:', expiry);
      return true;
    }

    // Clean up if expired
    if (active && now >= expiryDate) {
      console.log('[checkInfluencerMode] Influencer mode expired, cleaning up');
      await AsyncStorage.removeItem('influencer_mode');
    }

    return false;
  } catch (error) {
    console.error('[checkInfluencerMode] Error:', error);
    return false;
  }
};

/**
 * Get influencer mode data if active
 * @returns InfluencerMode object if active, null otherwise
 */
export const getInfluencerMode = async (): Promise<InfluencerMode | null> => {
  try {
    const influencerModeData = await AsyncStorage.getItem('influencer_mode');

    if (!influencerModeData) {
      return null;
    }

    const data: InfluencerMode = JSON.parse(influencerModeData);
    const now = new Date();
    const expiryDate = new Date(data.expiry);

    // Check if active and not expired
    if (data.active && now < expiryDate) {
      return data;
    }

    // Clean up if expired
    if (data.active && now >= expiryDate) {
      await AsyncStorage.removeItem('influencer_mode');
    }

    return null;
  } catch (error) {
    console.error('[getInfluencerMode] Error:', error);
    return null;
  }
};

/**
 * Clear influencer mode data
 */
export const clearInfluencerMode = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem('influencer_mode');
    console.log('[clearInfluencerMode] Influencer mode cleared');
  } catch (error) {
    console.error('[clearInfluencerMode] Error:', error);
  }
};

/**
 * Get days remaining in influencer mode
 * @returns number of days remaining, or 0 if not active
 */
export const getInfluencerDaysRemaining = async (): Promise<number> => {
  try {
    const influencerMode = await getInfluencerMode();

    if (!influencerMode) {
      return 0;
    }

    const now = new Date();
    const expiryDate = new Date(influencerMode.expiry);
    const diffTime = expiryDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return Math.max(0, diffDays);
  } catch (error) {
    console.error('[getInfluencerDaysRemaining] Error:', error);
    return 0;
  }
};
