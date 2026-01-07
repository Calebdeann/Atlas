import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { PhaseTemplate } from '../PhaseTemplate';
import { SingleSelectOption, MultiSelectOption } from '../FormComponents';
import { useOnboarding } from '@/contexts/OnboardingContext';
import { useAIQuestions } from '@/hooks/useAIQuestions';
import { theme } from '@/constants/theme';

interface AIQuestionPhaseProps {
  questionIndex: 0 | 1 | 2; // Which AI question to show (D1, D2, D3)
}

/**
 * Generic AI Question Phase Component
 * Used for D1, D2, D3 phases to display AI-generated questions
 * Layout matches D4-WhereHeard.tsx exactly
 */
export const AIQuestionPhase: React.FC<AIQuestionPhaseProps> = ({ questionIndex }) => {
  const { onboardingData, updateData } = useOnboarding();
  const { getQuestion, isReady, isLoading } = useAIQuestions();
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);

  const question = getQuestion(questionIndex);

  // DEBUG: Log question data

  // Initialize from saved data
  useEffect(() => {
    const savedAnswers = onboardingData.aiQuestionAnswers || [];
    const savedAnswer = savedAnswers.find(a => a.questionId === question?.id);
    if (savedAnswer && Array.isArray(savedAnswer.answer)) {
      setSelectedOptions(savedAnswer.answer);
    }
  }, [question, onboardingData.aiQuestionAnswers]);

  // Save answer when it changes
  useEffect(() => {
    if (!question) return;
    if (selectedOptions.length === 0) return;

    const currentAnswers = onboardingData.aiQuestionAnswers || [];
    const existingIndex = currentAnswers.findIndex(a => a.questionId === question.id);

    const newAnswer = {
      questionId: question.id,
      question: question.question,
      answer: selectedOptions,
    };

    let updatedAnswers;
    if (existingIndex >= 0) {
      updatedAnswers = [...currentAnswers];
      updatedAnswers[existingIndex] = newAnswer;
    } else {
      updatedAnswers = [...currentAnswers, newAnswer];
    }

    updateData({ aiQuestionAnswers: updatedAnswers });
  }, [selectedOptions, question]);

  const handleSingleSelect = (label: string) => {
    setSelectedOptions([label]);
  };

  const handleMultiSelect = (label: string) => {
    setSelectedOptions(prev =>
      prev.includes(label)
        ? prev.filter(o => o !== label)
        : [...prev, label]
    );
  };

  // Loading state
  if (isLoading || !isReady || !question) {
    return (
      <PhaseTemplate
        gradientColors={theme.sectionC.backgroundGradient}
        buttonText="Continue"
        scrollable={false}
      >
        <View style={styles.loadingContainer}>
          <Animated.View entering={FadeIn.duration(300)}>
            <Text style={styles.loadingText}>Preparing your question...</Text>
          </Animated.View>
        </View>
      </PhaseTemplate>
    );
  }

  return (
    <PhaseTemplate
      gradientColors={theme.sectionC.backgroundGradient}
      topPadding={30}
      title={question.question}
      subtitle={question.inputType === 'multi_select' ? 'Select all that apply' : undefined}
      textAlign="left"
    >
      <View style={styles.optionsContainer}>
        {question.options?.map((option, index) => {
          const isSelected = selectedOptions.includes(option.label);

          if (question.inputType === 'single_select') {
            return (
              <Animated.View
                key={option.label}
                entering={FadeInDown.delay(50 * (index + 1)).duration(400)}
              >
                <SingleSelectOption
                  label={option.label}
                  emoji={option.emoji}
                  selected={isSelected}
                  onSelect={() => handleSingleSelect(option.label)}
                />
              </Animated.View>
            );
          }

          return (
            <Animated.View
              key={option.label}
              entering={FadeInDown.delay(50 * (index + 1)).duration(400)}
            >
              <MultiSelectOption
                label={option.label}
                emoji={option.emoji}
                selected={isSelected}
                onToggle={() => handleMultiSelect(option.label)}
              />
            </Animated.View>
          );
        })}
      </View>
    </PhaseTemplate>
  );
};

// Export individual phase components for each AI question
export const D1AIQuestion: React.FC = () => <AIQuestionPhase questionIndex={0} />;
export const D2AIQuestion: React.FC = () => <AIQuestionPhase questionIndex={1} />;
export const D3AIQuestion: React.FC = () => <AIQuestionPhase questionIndex={2} />;

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    fontFamily: theme.typography.fontFamilyMedium,
    color: theme.sectionC.textSecondary,
  },
  optionsContainer: {
    marginTop: 0,
  },
});
