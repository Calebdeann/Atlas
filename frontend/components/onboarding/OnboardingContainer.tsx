import React, { useMemo, useState, useCallback } from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import SafeAreaView from '../SafeAreaView';
import { OnboardingHeader } from './OnboardingHeader';
import { OnboardingFooter } from './OnboardingFooter';
import { InfluencerOverlay } from './InfluencerOverlay';
import { useOnboarding, PHASE_FLOW } from '../../contexts/OnboardingContext';
import { theme, brandColors } from '../../constants/theme';

// Import new phase components
import { Welcome } from './phases/01-Welcome';
import { MascotIntro } from './phases/02-MascotIntro';
import { AssistantIdentity } from './phases/03-AssistantIdentity';
import { Validation } from './phases/04-Validation';
import { SetupContext } from './phases/05-SetupContext';
import { WhatToQuit } from './phases/06-WhatToQuit';
import { HowHeard } from './phases/07-HowHeard';
import { YourAge } from './phases/08-YourAge';
import { CigarettesPerDay } from './phases/09-CigarettesPerDay';
import { PackCost } from './phases/10-PackCost';
import { CostProjection } from './phases/11-CostProjection';
import { YourName } from './phases/12-YourName';
import { PersonalizedGreeting } from './phases/13-PersonalizedGreeting';
import { TransitionToPersonal } from './phases/13.5-TransitionToPersonal';
import { WhenStarted } from './phases/14-WhenStarted';
import { QuitMotive } from './phases/15-QuitMotive';
import { QuittingHard } from './phases/16-QuittingHard';
import { But } from './phases/17-But';
import { Effectiveness } from './phases/18-Effectiveness';
import { TriedBefore } from './phases/19-TriedBefore';
import { MostDifficult } from './phases/20-MostDifficult';
import { HardestPart } from './phases/21-HardestPart';
import { ObjectionHandling } from './phases/22-ObjectionHandling';
import { MotivationTieIn } from './phases/23-MotivationTieIn';
import { WellDone } from './phases/24-WellDone';
import { PeopleWhoMakeIt } from './phases/25-PeopleWhoMakeIt';
import { InFact } from './phases/27-InFact';
import { PeopleLikeYou } from './phases/28-PeopleLikeYou';
import { GetYourPlan } from './phases/29-GetYourPlan';
import { Calculating } from './phases/30-Calculating';
import { Results } from './phases/31-Results';
import { Wow } from './phases/34-Wow';
import { BrainDependent } from './phases/35-BrainDependent';
import { CanBeReversed } from './phases/36-CanBeReversed';
import { ShowYouHow } from './phases/37-ShowYouHow';
import { Roadmap } from './phases/38-Roadmap';
import { ProvenScience } from './phases/40-ProvenScience';
import { RankProjection } from './phases/41-RankProjection';
import { Testimonials } from './phases/42-Testimonials';
import { ForThisToWork } from './phases/43-ForThisToWork';
import { TakesCommitment } from './phases/44-TakesCommitment';
import { Remember } from './phases/45-Remember';
import { GoalsMeanNothing } from './phases/46-GoalsMeanNothing';
import { TimeToVow } from './phases/48-TimeToVow';
import { TheVow } from './phases/49-TheVow';
import { Paywall } from './phases/50-Paywall';
import { WelcomeDayOne } from './phases/51-WelcomeDayOne';
import { Login } from './phases/52-Login';
import { ReturningUserLogin } from './phases/53-ReturningUserLogin';

export const OnboardingContainer: React.FC = () => {
  const {
    currentPhase,
    nextPhase,
    onboardingData,
    resetOnboarding,
    buttonAppearDelay,
    buttonText,
    typingComplete,
    goToPhase,
  } = useOnboarding();

  const [devButtonsVisible, setDevButtonsVisible] = useState(false);

  const handleDevToggle = useCallback(() => {
    setDevButtonsVisible(prev => !prev);
  }, []);

  const handleInfluencerSuccess = useCallback(() => {
    goToPhase('52-Login');
  }, [goToPhase]);

  // Render the appropriate phase component
  const renderPhase = () => {
    switch (currentPhase) {
      // Phase 0: Entry Gate
      case '01-Welcome':
        return <Welcome />;
      case '02-MascotIntro':
        return <MascotIntro />;
      case '03-AssistantIdentity':
        return <AssistantIdentity />;
      case '04-Validation':
        return <Validation />;
      case '05-SetupContext':
        return <SetupContext />;

      // Phase 1: Primary Identification
      case '06-WhatToQuit':
        return <WhatToQuit />;

      // Phase 2: Acquisition Source
      case '07-HowHeard':
        return <HowHeard />;

      // Phase 3: Your Age
      case '08-YourAge':
        return <YourAge />;

      // Phase 4: Consumption Baseline
      case '09-CigarettesPerDay':
        return <CigarettesPerDay />;
      case '10-PackCost':
        return <PackCost />;
      case '11-CostProjection':
        return <CostProjection />;

      // Phase 5: User Identity
      case '12-YourName':
        return <YourName />;
      case '13-PersonalizedGreeting':
        return <PersonalizedGreeting />;
      case '13.5-TransitionToPersonal':
        return <TransitionToPersonal />;

      // Phase 5: Personal Background
      case '14-WhenStarted':
        return <WhenStarted />;

      // Phase 6: Motivation Layer
      case '15-QuitMotive':
        return <QuitMotive />;

      // Phase 7: Motivation Amplifier
      case '16-QuittingHard':
        return <QuittingHard />;
      case '17-But':
        return <But />;
      case '18-Effectiveness':
        return <Effectiveness />;

      // Phase 8: Quit History Branch
      case '19-TriedBefore':
        return <TriedBefore />;
      case '20-MostDifficult':
        return <MostDifficult />;

      // Phase 9: Anticipated Difficulty
      case '21-HardestPart':
        return <HardestPart />;

      // Phase 10: Objection Handling
      case '22-ObjectionHandling':
        return <ObjectionHandling />;
      case '23-MotivationTieIn':
        return <MotivationTieIn />;

      // Phase 11: Progressive Micro-Wins
      case '24-WellDone':
        return <WellDone />;
      case '25-PeopleWhoMakeIt':
        return <PeopleWhoMakeIt />;
      case '27-InFact':
        return <InFact />;

      // Phase 12: Social Proof Wall
      case '28-PeopleLikeYou':
        return <PeopleLikeYou />;
      case '29-GetYourPlan':
        return <GetYourPlan />;

      // Phase 13: Analysis Loading
      case '30-Calculating':
        return <Calculating />;

      // Phase 14: Results Breakdown
      case '31-Results':
        return <Results />;

      // Phase 16: Neuroscience Reveal
      case '34-Wow':
        return <Wow />;
      case '35-BrainDependent':
        return <BrainDependent />;
      case '36-CanBeReversed':
        return <CanBeReversed />;
      case '37-ShowYouHow':
        return <ShowYouHow />;

      // Phase 17: 72-Hour Roadmap
      case '38-Roadmap':
        return <Roadmap />;

      // Phase 18: Method & Science
      case '40-ProvenScience':
        return <ProvenScience />;

      // Phase 19: Rank Projection
      case '41-RankProjection':
        return <RankProjection />;

      // Phase 20: Social Proof Testimonials
      case '42-Testimonials':
        return <Testimonials />;

      // Phase 21: Commitment Conditioning
      case '43-ForThisToWork':
        return <ForThisToWork />;
      case '44-TakesCommitment':
        return <TakesCommitment />;
      case '45-Remember':
        return <Remember />;
      case '46-GoalsMeanNothing':
        return <GoalsMeanNothing />;
      case '48-TimeToVow':
        return <TimeToVow />;

      // Phase 22: The Vow
      case '49-TheVow':
        return <TheVow />;

      // Phase 23: Paywall & Completion
      case '50-Paywall':
        return <Paywall />;
      case '51-WelcomeDayOne':
        return <WelcomeDayOne />;
      case '52-Login':
        return <Login />;
      case '53-ReturningUserLogin':
        return <ReturningUserLogin />;

      default:
        return (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderText}>Phase: {currentPhase}</Text>
          </View>
        );
    }
  };

  // Determine if continue button should be disabled
  const isContinueDisabled = useMemo(() => {
    // If typing animation is in progress, disable button
    if (!typingComplete) {
      return true;
    }

    switch (currentPhase) {
      // Phase 1: Primary Identification
      case '06-WhatToQuit':
        return !onboardingData.quitType;

      // Phase 2: Acquisition Source
      case '07-HowHeard':
        return !onboardingData.acquisitionSource;

      // Phase 3: Your Age
      case '08-YourAge':
        return !onboardingData.age;

      // Phase 4: Consumption Baseline
      case '09-CigarettesPerDay':
        return onboardingData.cigarettesPerDay === undefined;
      case '10-PackCost':
        return !onboardingData.packCost;

      // Phase 5: User Identity
      case '12-YourName':
        return !onboardingData.name || onboardingData.name.trim().length === 0;

      // Phase 5: Personal Background
      case '14-WhenStarted':
        return !onboardingData.whenStarted;

      // Phase 6: Motivation Layer
      case '15-QuitMotive':
        return !onboardingData.quitMotives || onboardingData.quitMotives.length === 0;

      // Phase 8: Quit History Branch
      case '19-TriedBefore':
        return onboardingData.triedBefore === undefined;
      case '20-MostDifficult':
        return !onboardingData.mostDifficult || onboardingData.mostDifficult.length === 0;

      // Phase 9: Anticipated Difficulty
      case '21-HardestPart':
        return !onboardingData.hardestPart || onboardingData.hardestPart.length === 0;

      default:
        return false;
    }
  }, [currentPhase, onboardingData, typingComplete]);

  // Hide header for certain phases
  const shouldHideHeader =
    currentPhase === '01-Welcome' ||
    currentPhase === '30-Calculating' ||
    currentPhase === '49-TheVow' ||
    currentPhase === '50-Paywall' ||
    currentPhase === '51-WelcomeDayOne' ||
    currentPhase === '52-Login' ||
    currentPhase === '53-ReturningUserLogin';

  // Hide footer for certain phases
  const shouldHideFooter =
    currentPhase === '01-Welcome' ||
    currentPhase === '30-Calculating' ||
    currentPhase === '49-TheVow' ||
    currentPhase === '50-Paywall' ||
    currentPhase === '52-Login' ||
    currentPhase === '53-ReturningUserLogin';

  // Skip SafeAreaView for edge-to-edge phases (branded Welcome)
  const shouldSkipSafeArea = currentPhase === '01-Welcome';

  const innerContent = (
    <View style={styles.wrapper}>
      {!shouldHideHeader && (
        <OnboardingHeader
          iconColor={brandColors.text}
        />
      )}

      <Animated.View
        key={currentPhase}
        entering={FadeIn.duration(600)}
        exiting={FadeOut.duration(300)}
        style={styles.phaseContainer}
      >
        {renderPhase()}
      </Animated.View>

      {!shouldHideFooter && (
        <OnboardingFooter
          buttonText={buttonText}
          onContinue={nextPhase}
          disabled={isContinueDisabled}
          appearDelay={buttonAppearDelay}
          currentPhase={currentPhase}
        />
      )}
    </View>
  );

  const content = shouldSkipSafeArea ? (
    <View style={styles.container}>{innerContent}</View>
  ) : (
    <SafeAreaView edges={['top', 'bottom']} style={styles.container}>
      {innerContent}
    </SafeAreaView>
  );

  return (
    <View style={styles.gradientWrapper}>
      <View style={[styles.gradient, { backgroundColor: shouldSkipSafeArea ? 'transparent' : brandColors.background }]}>
        {content}
      </View>

      {/* Influencer Overlay - hidden trigger in top-right corner */}
      <InfluencerOverlay
        onDevToggle={handleDevToggle}
        onInfluencerSuccess={handleInfluencerSuccess}
      />

      {/* Floating Dev Buttons - only visible when toggled */}
      {__DEV__ && devButtonsVisible && (
        <View style={styles.floatingButtonsContainer}>
          <TouchableOpacity
            style={styles.floatingButton}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              // Dev button bypasses BACK_NAVIGATION_ALLOWED
              const currentIndex = PHASE_FLOW.indexOf(currentPhase);
              if (currentIndex > 0) {
                goToPhase(PHASE_FLOW[currentIndex - 1]);
              }
            }}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={24} color={brandColors.text} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.floatingButton}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              const currentIndex = PHASE_FLOW.indexOf(currentPhase);
              if (currentIndex < PHASE_FLOW.length - 1) {
                goToPhase(PHASE_FLOW[currentIndex + 1]);
              }
            }}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-forward" size={24} color={brandColors.text} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.floatingButton}
            onPress={async () => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              await AsyncStorage.removeItem('influencer_mode');
              resetOnboarding();
            }}
            activeOpacity={0.7}
          >
            <Ionicons name="refresh" size={24} color={brandColors.text} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.floatingButton, { backgroundColor: 'rgba(59, 130, 246, 0.8)' }]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              goToPhase('52-Login');
            }}
            activeOpacity={0.7}
          >
            <Ionicons name="log-in" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.phaseLabel}>
            <Text style={styles.phaseLabelText}>{currentPhase}</Text>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradientWrapper: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  wrapper: {
    flex: 1,
  },
  phaseContainer: {
    flex: 1,
  },
  placeholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: brandColors.text,
    fontSize: 18,
  },
  floatingButtonsContainer: {
    position: 'absolute',
    top: 75,
    left: theme.spacing.md,
    flexDirection: 'row',
    gap: 8,
  },
  floatingButton: {
    width: 36,
    height: 36,
    borderRadius: theme.borderRadius.full,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.shadows.md,
  },
  phaseLabel: {
    height: 36,
    paddingHorizontal: 12,
    borderRadius: theme.borderRadius.full,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  phaseLabelText: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 12,
    fontWeight: '600',
  },
});
