import React, { useState, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  FlatList,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { theme, brandColors } from '@/constants/theme';
import { useLesson, useCompleteLesson } from '@/hooks/useModules';
import { Slide } from '@/lib/api';
import { mixpanelService } from '@/services/mixpanel';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function LessonScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { moduleId, lessonId } = useLocalSearchParams<{ moduleId: string; lessonId: string }>();
  const { data, isLoading, error } = useLesson(moduleId!, lessonId!);
  const completeLesson = useCompleteLesson();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<Record<number, string>>({});
  const flatListRef = useRef<FlatList>(null);

  const slides = (data?.lesson?.slides as Slide[]) || [];
  const isLastSlide = currentIndex === slides.length - 1;
  const currentSlide = slides[currentIndex];
  const hasOptions = currentSlide?.options && currentSlide.options.length > 0;
  const isOptionSelected = !hasOptions || selectedOptions[currentIndex] !== undefined;

  const handleNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (isLastSlide) {
      // Complete lesson
      completeLesson.mutate(
        { moduleId: moduleId!, lessonId: lessonId! },
        {
          onSuccess: () => {
            mixpanelService.trackLessonCompleted(moduleId!, lessonId!, 0);
            router.back();
          },
          onError: (error) => {
            Alert.alert('Error', error.message);
          },
        }
      );
    } else {
      // Go to next slide
      const nextIndex = currentIndex + 1;
      flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
      setCurrentIndex(nextIndex);
    }
  };

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (currentIndex > 0) {
      const prevIndex = currentIndex - 1;
      flatListRef.current?.scrollToIndex({ index: prevIndex, animated: true });
      setCurrentIndex(prevIndex);
    } else {
      router.back();
    }
  };

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  }).current;

  const handleSelectOption = (slideIndex: number, option: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSelectedOptions(prev => ({ ...prev, [slideIndex]: option }));
  };

  const renderSlide = ({ item, index }: { item: Slide; index: number }) => {
    const selectedOption = selectedOptions[index];

    return (
      <View style={[styles.slide, { width: SCREEN_WIDTH }]}>
        <View style={styles.slideContent}>
          <Text style={styles.headline}>{item.headline}</Text>
          {item.body ? <Text style={styles.body}>{item.body}</Text> : null}
          {item.options && (
            <View style={styles.optionsContainer}>
              {item.options.map((option, idx) => {
                const isSelected = selectedOption === option;
                return (
                  <TouchableOpacity
                    key={idx}
                    activeOpacity={0.7}
                    onPress={() => handleSelectOption(index, option)}
                    style={styles.optionWrapper}
                  >
                    <View style={[styles.optionButton, isSelected && styles.optionButtonSelected]}>
                      <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>
                        {option}
                      </Text>
                      <View style={[styles.optionRadio, isSelected && styles.optionRadioSelected]}>
                        {isSelected && (
                          <Ionicons name="checkmark-sharp" size={16} color={theme.common.white} />
                        )}
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>
      </View>
    );
  };

  if (isLoading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={brandColors.primary} />
      </View>
    );
  }

  if (error || !data?.lesson) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.errorText}>Failed to load lesson</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.headerButton}>
          <Ionicons name="arrow-back" size={24} color={brandColors.text} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.lessonTitle} numberOfLines={1}>
            {data.lesson.title}
          </Text>
          <Text style={styles.moduleName}>{data.lesson.module.name}</Text>
        </View>
        <TouchableOpacity onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.back(); }} style={styles.headerButton}>
          <Ionicons name="close" size={24} color={brandColors.text} />
        </TouchableOpacity>
      </View>

      {/* Progress bar */}
      <View style={styles.progressContainer}>
        {slides.map((_, idx) => (
          <View
            key={idx}
            style={[
              styles.progressDot,
              idx <= currentIndex && styles.progressDotActive,
            ]}
          />
        ))}
      </View>

      {/* Slides */}
      <FlatList
        ref={flatListRef}
        data={slides}
        renderItem={renderSlide}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ itemVisiblePercentThreshold: 50 }}
        keyExtractor={(_, index) => index.toString()}
        scrollEnabled={false}
      />

      {/* Footer */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <TouchableOpacity
          style={[
            styles.nextButton,
            (completeLesson.isPending || !isOptionSelected) && styles.nextButtonDisabled
          ]}
          onPress={handleNext}
          disabled={completeLesson.isPending || !isOptionSelected}
        >
          {completeLesson.isPending ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.nextButtonText}>
              {isLastSlide ? 'Complete' : 'Continue'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: brandColors.background,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerButton: {
    padding: 8,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  lessonTitle: {
    fontSize: 16,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
  },
  moduleName: {
    fontSize: 12,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.textSecondary,
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 6,
  },
  progressDot: {
    height: 4,
    flex: 1,
    maxWidth: 40,
    backgroundColor: brandColors.border,
    borderRadius: 2,
  },
  progressDotActive: {
    backgroundColor: brandColors.primary,
  },
  slide: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  slideContent: {
    alignItems: 'center',
  },
  headline: {
    fontSize: 28,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 36,
  },
  body: {
    fontSize: 18,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.textSecondary,
    textAlign: 'center',
    lineHeight: 28,
  },
  optionsContainer: {
    marginTop: 32,
    width: '100%',
    gap: 12,
  },
  optionWrapper: {
    marginBottom: 0,
  },
  optionButton: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: brandColors.white,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderWidth: 2,
    borderColor: brandColors.border,
    shadowColor: brandColors.border,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  optionButtonSelected: {
    borderWidth: 2,
    borderColor: brandColors.borderDark,
    backgroundColor: brandColors.primary,
  },
  optionText: {
    flex: 1,
    fontSize: 16,
    fontFamily: theme.typography.fontFamilyMedium,
    color: brandColors.text,
    textAlign: 'left',
    paddingRight: 32,
  },
  optionTextSelected: {
    color: brandColors.white,
  },
  optionRadio: {
    position: 'absolute',
    right: 16,
    width: 24,
    height: 24,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: brandColors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: brandColors.white,
  },
  optionRadioSelected: {
    backgroundColor: 'transparent',
    borderColor: brandColors.white,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  nextButton: {
    backgroundColor: brandColors.primary,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 3,
    borderColor: brandColors.borderDark,
    shadowColor: brandColors.borderDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  nextButtonDisabled: {
    opacity: 0.6,
  },
  nextButtonText: {
    fontSize: 18,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.white,
  },
  errorText: {
    fontSize: 16,
    fontFamily: theme.typography.fontFamilyRegular,
    color: theme.common.error,
    marginBottom: 16,
  },
  backButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  backButtonText: {
    fontSize: 16,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
  },
});
