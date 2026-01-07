import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
  withRepeat,
  Easing,
} from 'react-native-reanimated';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { brandColors, theme } from '../../../constants/theme';
import { SmokelessCard, CARD_GRADIENTS } from '../SmokelessCard';
import { useOnboarding } from '../../../contexts/OnboardingContext';

const LesslyProud = require('../../../assets/images/lessly/smoking.png');

// Avatar colors matching the actual community page
const AVATAR_COLORS = ['#E9D5FF', '#FEF4D1', '#EAF3F7', '#FECACA', '#D1FAE5', '#FED7AA'];

// Example community posts - matching actual community page style
const communityPosts = [
  {
    name: 'Sarah M.',
    days: 14,
    timeAgo: '2h ago',
    message: 'Two weeks in! The cravings are so much weaker now. This community kept me going through the worst nights.',
    likes: 47,
    comments: 12,
    avatarColor: AVATAR_COLORS[0],
  },
  {
    name: 'Michael R.',
    days: 3,
    timeAgo: '5h ago',
    message: 'Just hit 72 hours. I actually did it. The panic button saved me at 3am last night. Thank you all for the support.',
    likes: 89,
    comments: 23,
    avatarColor: AVATAR_COLORS[1],
  },
  {
    name: 'Emma L.',
    days: 30,
    timeAgo: '1d ago',
    message: 'One month smoke-free. I can breathe again. Literally. This app changed my life.',
    likes: 124,
    comments: 31,
    avatarColor: AVATAR_COLORS[4],
  },
];

// Day breakdown data
const dayBreakdowns = [
  {
    day: 'Day 1',
    subtitle: 'The first 24 hours',
    hours: [
      { time: 'Hour 1-2', state: 'Panic', description: "We explain what's happening" },
      { time: 'Hour 4-6', state: 'Bargaining', description: 'We catch the lies' },
      { time: 'Hour 8-12', state: 'Anxiety', description: 'We ground you' },
      { time: 'Hour 18-24', state: 'Fatigue', description: 'We guide rest' },
    ],
  },
  {
    day: 'Day 2',
    subtitle: 'Hours 24-48',
    hours: [
      { time: 'Morning', state: 'Nostalgia', description: 'We reframe memories' },
      { time: 'Afternoon', state: 'Anger', description: 'We channel it' },
      { time: 'Evening', state: 'Doubt', description: 'We restore belief' },
      { time: 'Night', state: 'Hope', description: 'We reinforce progress' },
    ],
  },
  {
    day: 'Day 3',
    subtitle: 'Hours 48-72',
    hours: [
      { time: 'Morning', state: 'Clarity', description: 'You see the truth' },
      { time: 'Afternoon', state: 'Strength', description: 'You feel power' },
      { time: 'Evening', state: 'Freedom', description: 'You confirm it' },
      { time: 'Night', state: 'Victory', description: 'You celebrate' },
    ],
  },
];

// Real scenario comparisons - visceral moments
const realScenarios = [
  {
    scenario: '3am. Can\'t sleep.',
    emotion: 'Mind screaming for a cigarette.',
    without: 'You give in. Back to day 0.',
    withApp: 'Panic Flow talks you through. You wake up on Day 2.',
  },
  {
    scenario: 'After a stressful call.',
    emotion: 'Hands shaking. Old habit kicks in.',
    without: 'One "stress cigarette." Then another.',
    withApp: '90-second breathing exercise. Crisis averted.',
  },
  {
    scenario: 'Friends are smoking outside.',
    emotion: 'FOMO hits hard.',
    without: 'You "borrow" one. Spiral begins.',
    withApp: 'We remind you why you started. You stay inside.',
  },
];


// Panic button simulation component - mimics the actual tab bar
const PanicButtonSimulation: React.FC = () => {
  const [showResponse, setShowResponse] = useState(false);
  const pulseScale = useSharedValue(1);

  useEffect(() => {
    pulseScale.value = withRepeat(
      withSequence(
        withTiming(1.08, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, []);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setShowResponse(!showResponse);
  };

  return (
    <View style={styles.simulationContainer}>
      {/* Response popup - appears above the tab bar */}
      {showResponse && (
        <Animated.View
          entering={FadeInUp.duration(300)}
          style={styles.responsePopup}
        >
          <View style={styles.responseHeader}>
            <Image
              source={LesslyProud}
              style={styles.responseMascot}
              contentFit="contain"
            />
            <Text style={styles.responseTitle}>Smokeless</Text>
          </View>
          <Text style={styles.responseText}>
            That's not a craving — that's the addiction losing its grip. This feeling peaks in 3 minutes, then fades.
          </Text>
          <View style={styles.responseActions}>
            <View style={styles.responseAction}>
              <Ionicons name="heart-outline" size={14} color={brandColors.text} />
              <Text style={styles.responseActionText}>Breathe</Text>
            </View>
            <View style={styles.responseAction}>
              <Ionicons name="chatbubble-outline" size={14} color={brandColors.text} />
              <Text style={styles.responseActionText}>Talk to coach</Text>
            </View>
          </View>
        </Animated.View>
      )}

      {/* Simulated tab bar */}
      <View style={styles.tabBarSimulation}>
        <View style={styles.tabItem}>
          <Ionicons name="home" size={22} color="#B8BCC4" />
          <Text style={styles.tabLabel}>Home</Text>
        </View>
        <View style={styles.tabItem}>
          <Ionicons name="heart" size={22} color="#B8BCC4" />
          <Text style={styles.tabLabel}>Recovery</Text>
        </View>

        {/* Center panic button */}
        <View style={styles.panicButtonWrapper}>
          <Animated.View style={pulseStyle}>
            <TouchableOpacity
              style={styles.panicButton}
              onPress={handlePress}
              activeOpacity={0.8}
            >
              <Ionicons name="flash" size={28} color={brandColors.white} />
            </TouchableOpacity>
          </Animated.View>
          {!showResponse && (
            <Text style={styles.tapHint}>Tap me</Text>
          )}
        </View>

        <View style={styles.tabItem}>
          <Ionicons name="chatbubbles" size={22} color="#B8BCC4" />
          <Text style={styles.tabLabel}>Community</Text>
        </View>
        <View style={styles.tabItem}>
          <Ionicons name="person" size={22} color="#B8BCC4" />
          <Text style={styles.tabLabel}>Profile</Text>
        </View>
      </View>
    </View>
  );
};

export const Roadmap: React.FC = () => {
  const [expandedDay, setExpandedDay] = useState<number | null>(0);
  const { onboardingData } = useOnboarding();

  // Fixed date 83 days ago for the card preview
  const previewQuitDate = new Date();
  previewQuitDate.setDate(previewQuitDate.getDate() - 83);

  const toggleDay = (index: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setExpandedDay(expandedDay === index ? null : index);
  };

  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Intro: The critical 72 hours */}
      <Animated.View entering={FadeIn.duration(400)} style={styles.introCard}>
        <View style={styles.introMascotRow}>
          <Image
            source={LesslyProud}
            style={styles.introMascot}
            contentFit="contain"
          />
          <View style={styles.introTextContainer}>
            <Text style={styles.introHighlight}>The first 72 hours</Text>
            <Text style={styles.introTitle}>are the hardest.</Text>
            <Text style={styles.introSubtitle}>And the most important.</Text>
          </View>
        </View>
        <View style={styles.introDivider} />
        <Text style={styles.introPromise}>
          That's why we'll guide you closely through every hour, every craving, every moment.
        </Text>
      </Animated.View>

      {/* Section 1: 72-Hour Roadmap */}
      <View style={styles.section}>
        <Animated.View entering={FadeIn.delay(200).duration(400)} style={styles.header}>
          <Text style={styles.sectionTitle}>Your 72-Hour Roadmap</Text>
          <Text style={styles.sectionSubtitle}>
            We know exactly what you'll feel — and when.
          </Text>
        </Animated.View>

        <View style={styles.daysContainer}>
          {dayBreakdowns.map((dayData, index) => (
            <Animated.View
              key={dayData.day}
              entering={FadeInDown.delay(200 + index * 100).duration(500)}
            >
              <TouchableOpacity
                style={styles.dayCard}
                onPress={() => toggleDay(index)}
                activeOpacity={0.8}
              >
                <View style={styles.dayHeader}>
                  <View style={styles.dayInfo}>
                    <Text style={styles.dayTitle}>{dayData.day}</Text>
                    <Text style={styles.daySubtitle}>{dayData.subtitle.toUpperCase()}</Text>
                  </View>
                  <Ionicons
                    name={expandedDay === index ? 'chevron-up' : 'chevron-down'}
                    size={20}
                    color={brandColors.textSecondary}
                  />
                </View>

                {expandedDay === index && (
                  <Animated.View
                    entering={FadeInDown.duration(200)}
                    style={styles.hoursContainer}
                  >
                    {dayData.hours.map((hour, hourIndex) => (
                      <View key={hourIndex} style={styles.hourItem}>
                        <View style={styles.hourDot} />
                        <View style={styles.hourContent}>
                          <View style={styles.hourTitleRow}>
                            <Text style={styles.hourState}>{hour.state}</Text>
                            <View style={styles.hourTimePill}>
                              <Text style={styles.hourTimeText}>{hour.time}</Text>
                            </View>
                          </View>
                          <Text style={styles.hourDescription}>{hour.description}</Text>
                        </View>
                      </View>
                    ))}
                  </Animated.View>
                )}
              </TouchableOpacity>
            </Animated.View>
          ))}
        </View>
      </View>

      {/* Section 2: Panic Button Simulation */}
      <View style={styles.section}>
        <Animated.View entering={FadeIn.delay(500).duration(400)} style={styles.headerWithMoreSpace}>
          <Text style={styles.sectionTitle}>Smokeless Is Your Safety Net</Text>
          <Text style={styles.sectionSubtitle}>
            When a craving hits, help is one tap away.
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(600).duration(500)}>
          <PanicButtonSimulation />
        </Animated.View>
      </View>

      {/* Section 3: Your Smokeless Card */}
      <View style={styles.section}>
        <Animated.View entering={FadeIn.delay(700).duration(400)} style={styles.header}>
          <Text style={styles.sectionTitle}>Get Your Smokeless Card</Text>
          <Text style={styles.sectionSubtitle}>
            Your personal Smokeless card tracks your progress.
          </Text>
        </Animated.View>

        <Animated.View
          entering={FadeInUp.delay(800).duration(500)}
          style={styles.cardPreviewContainer}
        >
          <SmokelessCard
            data={{
              name: onboardingData.name || 'Your Name',
              quitDate: previewQuitDate,
              yearsReclaimed: 0.23,
              achievementCount: 7,
              gradientColors: CARD_GRADIENTS.sage,
            }}
            width={280}
          />
          <Text style={styles.cardCaption}>
            Watch your stats grow as you progress
          </Text>
        </Animated.View>
      </View>

      {/* Section 4: Community */}
      <View style={styles.section}>
        <Animated.View entering={FadeIn.delay(900).duration(400)} style={styles.header}>
          <Text style={styles.sectionTitle}>Join the Community</Text>
          <Text style={styles.sectionSubtitle}>
            14,832 people supporting each other
          </Text>
        </Animated.View>

        {communityPosts.map((post, index) => (
          <Animated.View
            key={index}
            entering={FadeInUp.delay(1000 + index * 100).duration(500)}
            style={styles.communityPost}
          >
            <View style={styles.postHeader}>
              <View style={[styles.postAvatar, { backgroundColor: post.avatarColor }]}>
                <Text style={styles.postAvatarText}>{post.name.charAt(0)}</Text>
              </View>
              <View style={styles.postMeta}>
                <View style={styles.postNameRow}>
                  <Text style={styles.postName}>{post.name}</Text>
                  <View style={styles.dayBadge}>
                    <Text style={styles.dayBadgeText}>Day {post.days}</Text>
                  </View>
                </View>
                <Text style={styles.postTime}>{post.timeAgo}</Text>
              </View>
            </View>
            <Text style={styles.postMessage}>{post.message}</Text>
            <View style={styles.postFooter}>
              <View style={styles.postAction}>
                <Ionicons name="heart" size={18} color="#EF4444" />
                <Text style={styles.postActionText}>{post.likes}</Text>
              </View>
              <View style={styles.postAction}>
                <Ionicons name="chatbubble-outline" size={18} color="#6B7280" />
                <Text style={styles.postActionText}>{post.comments}</Text>
              </View>
            </View>
          </Animated.View>
        ))}
      </View>

      {/* Section 5: Real Scenarios - Visceral Comparison */}
      <View style={styles.section}>
        <Animated.View entering={FadeIn.delay(1300).duration(400)} style={styles.header}>
          <Text style={styles.sectionTitle}>When Cravings Hit Hardest</Text>
          <Text style={styles.sectionSubtitle}>
            This time, you won't face them alone.
          </Text>
        </Animated.View>

        {realScenarios.map((item, index) => (
          <Animated.View
            key={index}
            entering={FadeInUp.delay(1400 + index * 150).duration(500)}
            style={styles.scenarioCard}
          >
            <View style={styles.scenarioHeader}>
              <Text style={styles.scenarioTitle}>{item.scenario}</Text>
              <Text style={styles.scenarioEmotion}>{item.emotion}</Text>
            </View>

            <View style={styles.scenarioComparison}>
              <View style={styles.scenarioWithout}>
                <View style={styles.scenarioIconBad}>
                  <Ionicons name="close" size={14} color="#EF4444" />
                </View>
                <View style={styles.scenarioTextContainer}>
                  <Text style={styles.scenarioLabel}>WITHOUT HELP</Text>
                  <Text style={styles.scenarioWithoutText}>{item.without}</Text>
                </View>
              </View>

              <View style={styles.scenarioWith}>
                <View style={styles.scenarioIconGood}>
                  <Ionicons name="checkmark" size={14} color={brandColors.primary} />
                </View>
                <View style={styles.scenarioTextContainer}>
                  <Text style={styles.scenarioLabelGood}>WITH SMOKELESS</Text>
                  <Text style={styles.scenarioWithText}>{item.withApp}</Text>
                </View>
              </View>
            </View>
          </Animated.View>
        ))}
      </View>

      {/* Section 6: Social Proof */}
      <Animated.View
        entering={FadeIn.delay(1800).duration(400)}
        style={styles.socialProofCard}
      >
        <View style={styles.socialProofStats}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>14,832</Text>
            <Text style={styles.statLabel}>people used this exact roadmap</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>72hrs</Text>
            <Text style={styles.statLabel}>to break free from nicotine</Text>
          </View>
        </View>

        <Text style={styles.socialProofMessage}>
          Every craving. Every trigger. Every moment of doubt.{'\n'}
          <Text style={styles.socialProofHighlight}>Smokeless has your back.</Text>
        </Text>
      </Animated.View>

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
    backgroundColor: brandColors.background,
  },
  scrollContent: {
    paddingTop: theme.spacing.lg,
    paddingHorizontal: theme.spacing.lg,
  },

  // Intro card - outcome focused
  introCard: {
    backgroundColor: brandColors.white,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
    borderWidth: 1,
    borderColor: brandColors.border,
  },
  introMascotRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  introMascot: {
    width: 80,
    height: 80,
  },
  introTextContainer: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  introHighlight: {
    fontSize: 14,
    fontWeight: '600',
    color: brandColors.primary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  introTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: brandColors.text,
    lineHeight: 30,
  },
  introSubtitle: {
    fontSize: 24,
    fontWeight: '700',
    color: brandColors.text,
  },
  introDivider: {
    height: 1,
    backgroundColor: brandColors.border,
    marginVertical: theme.spacing.md,
  },
  introPromise: {
    fontSize: 15,
    color: brandColors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },

  section: {
    marginBottom: theme.spacing.xl * 1,
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  headerWithMoreSpace: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: brandColors.text,
    textAlign: 'center',
    marginBottom: theme.spacing.xs,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: brandColors.textSecondary,
    textAlign: 'center',
  },

  // Day cards
  daysContainer: {
    gap: theme.spacing.sm,
  },
  dayCard: {
    backgroundColor: brandColors.white,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: brandColors.border,
    overflow: 'hidden',
  },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md,
  },
  dayInfo: {
    flex: 1,
  },
  dayTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: brandColors.text,
    marginBottom: 2,
  },
  daySubtitle: {
    fontSize: 10,
    fontWeight: '600',
    color: brandColors.textSecondary,
    letterSpacing: 0.8,
  },
  hoursContainer: {
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.xs,
    paddingBottom: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: brandColors.border,
  },
  hourItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: theme.spacing.sm,
    gap: theme.spacing.sm,
  },
  hourDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: brandColors.textSecondary,
    marginTop: 6,
    opacity: 0.4,
  },
  hourContent: {
    flex: 1,
  },
  hourTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  hourState: {
    fontSize: 15,
    fontWeight: '600',
    color: brandColors.text,
  },
  hourTimePill: {
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  hourTimeText: {
    fontSize: 9,
    fontWeight: '600',
    color: brandColors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  hourDescription: {
    fontSize: 13,
    color: brandColors.textSecondary,
    lineHeight: 17,
  },

  // Panic button simulation - tab bar style
  simulationContainer: {
    alignItems: 'center',
  },
  tabBarSimulation: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    backgroundColor: brandColors.white,
    borderRadius: theme.borderRadius.lg,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.sm,
    borderWidth: 1,
    borderColor: brandColors.border,
    width: '100%',
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    flex: 1,
  },
  tabLabel: {
    fontSize: 10,
    color: '#B8BCC4',
    marginTop: 4,
    fontWeight: '500',
  },
  panicButtonWrapper: {
    alignItems: 'center',
    marginTop: -28,
  },
  panicButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#E85555',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#E85555',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  tapHint: {
    marginTop: 6,
    fontSize: 11,
    color: brandColors.primary,
    fontWeight: '600',
  },
  responsePopup: {
    width: '100%',
    backgroundColor: brandColors.white,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: brandColors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  responseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  responseMascot: {
    width: 32,
    height: 32,
    marginRight: 8,
  },
  responseTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: brandColors.text,
  },
  responseText: {
    fontSize: 14,
    color: brandColors.text,
    lineHeight: 20,
    marginBottom: theme.spacing.md,
  },
  responseActions: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  responseAction: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.06)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  responseActionText: {
    fontSize: 11,
    fontWeight: '600',
    color: brandColors.text,
  },

  // Real scenario cards
  scenarioCard: {
    backgroundColor: brandColors.white,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: brandColors.border,
  },
  scenarioHeader: {
    marginBottom: theme.spacing.md,
    paddingBottom: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: brandColors.border,
  },
  scenarioTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: brandColors.text,
    marginBottom: 4,
  },
  scenarioEmotion: {
    fontSize: 14,
    color: brandColors.textSecondary,
    fontStyle: 'italic',
  },
  scenarioComparison: {
    gap: theme.spacing.sm,
  },
  scenarioWithout: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: 'rgba(239, 68, 68, 0.05)',
    borderRadius: theme.borderRadius.sm,
    padding: theme.spacing.sm,
  },
  scenarioIconBad: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.sm,
  },
  scenarioWith: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: 'rgba(96, 230, 114, 0.18)',
    borderRadius: theme.borderRadius.sm,
    padding: theme.spacing.sm,
  },
  scenarioIconGood: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(96, 230, 114, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.sm,
  },
  scenarioTextContainer: {
    flex: 1,
  },
  scenarioLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#EF4444',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  scenarioLabelGood: {
    fontSize: 10,
    fontWeight: '700',
    color: brandColors.primary,
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  scenarioWithoutText: {
    fontSize: 14,
    color: brandColors.text,
    lineHeight: 20,
  },
  scenarioWithText: {
    fontSize: 14,
    color: brandColors.text,
    lineHeight: 20,
    fontWeight: '500',
  },

  // Smokeless Card preview
  cardPreviewContainer: {
    alignItems: 'center',
  },
  cardCaption: {
    fontSize: 13,
    color: brandColors.textSecondary,
    marginTop: theme.spacing.md,
    textAlign: 'center',
  },

  // Community posts - matching actual community page
  communityPost: {
    backgroundColor: brandColors.white,
    borderRadius: 16,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  postAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.sm,
  },
  postAvatarText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A2332',
  },
  postMeta: {
    flex: 1,
  },
  postNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  postName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A2332',
    marginRight: 8,
  },
  dayBadge: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  dayBadgeText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7280',
  },
  postTime: {
    fontSize: 13,
    color: '#9CA3AF',
  },
  postMessage: {
    fontSize: 15,
    color: '#1A2332',
    lineHeight: 22,
    marginBottom: theme.spacing.sm,
  },
  postFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  postAction: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  postActionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
    marginLeft: 6,
  },

  // Social proof
  socialProofCard: {
    backgroundColor: brandColors.primary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    borderWidth: 3,
    borderColor: brandColors.borderDark,
    shadowColor: brandColors.borderDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  socialProofStats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: '700',
    color: brandColors.white,
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    marginHorizontal: theme.spacing.md,
  },
  socialProofMessage: {
    fontSize: 15,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    lineHeight: 22,
  },
  socialProofHighlight: {
    fontWeight: '700',
    color: brandColors.white,
  },

  bottomSpacer: {
    height: theme.spacing.xl,
  },
});

export default Roadmap;
