import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  FlatList,
  ActivityIndicator,
  Keyboard,
  Alert,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  withDelay,
} from 'react-native-reanimated';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';

import { theme, brandColors } from '@/constants/theme';
import { getTherapistMessages, sendTherapistMessage, TherapistMessage } from '@/lib/api';
import { QuickResponseGrid } from '@/components/QuickResponseGrid';
import { useAuth } from '@/contexts/AuthContext';
import { useOnboarding } from '@/contexts/OnboardingContext';
import { mixpanelService } from '@/services/mixpanel';

// Typing dots component
function TypingDots() {
  const dot1 = useSharedValue(0);
  const dot2 = useSharedValue(0);
  const dot3 = useSharedValue(0);

  useEffect(() => {
    dot1.value = withRepeat(
      withSequence(withTiming(1, { duration: 300 }), withTiming(0, { duration: 300 })),
      -1
    );
    dot2.value = withDelay(
      150,
      withRepeat(withSequence(withTiming(1, { duration: 300 }), withTiming(0, { duration: 300 })), -1)
    );
    dot3.value = withDelay(
      300,
      withRepeat(withSequence(withTiming(1, { duration: 300 }), withTiming(0, { duration: 300 })), -1)
    );
  }, []);

  const style1 = useAnimatedStyle(() => ({ opacity: 0.3 + dot1.value * 0.7 }));
  const style2 = useAnimatedStyle(() => ({ opacity: 0.3 + dot2.value * 0.7 }));
  const style3 = useAnimatedStyle(() => ({ opacity: 0.3 + dot3.value * 0.7 }));

  return (
    <View style={typingStyles.dotsContainer}>
      <Animated.View style={[typingStyles.dot, style1]} />
      <Animated.View style={[typingStyles.dot, style2]} />
      <Animated.View style={[typingStyles.dot, style3]} />
    </View>
  );
}

const typingStyles = StyleSheet.create({
  dotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 22,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#9CA3AF',
  },
});

export default function TherapistChatScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const insets = useSafeAreaInsets();
  const { panic } = useLocalSearchParams<{ panic?: string }>();
  const { user, loading: authLoading } = useAuth();
  const { resetOnboarding, goToPhase } = useOnboarding();
  const [message, setMessage] = useState('');
  const [isAiTyping, setIsAiTyping] = useState(false);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [showQuickResponses, setShowQuickResponses] = useState(panic === 'true');
  const [hasShownAlert, setHasShownAlert] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const sessionMessageCount = useRef(0);
  const inputOpacity = useSharedValue(panic === 'true' ? 0 : 1);
  const quickResponseOpacity = useSharedValue(panic === 'true' ? 1 : 0);

  // Check authentication on mount
  useEffect(() => {
    // Wait for auth to finish loading before checking
    if (!authLoading && !user && !hasShownAlert) {
      console.log('⚠️ User not authenticated, showing alert');
      setHasShownAlert(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);

      // Use setTimeout to ensure alert shows after navigation is complete
      setTimeout(() => {
        Alert.alert(
          'Authentication Required',
          'Please sign in to access the therapist chat.',
          [
            {
              text: 'Cancel',
              style: 'cancel',
              onPress: () => router.back(),
            },
            {
              text: 'Sign In',
              onPress: async () => {
                router.back();
                await resetOnboarding();
                await goToPhase('G1');
              },
            },
          ]
        );
      }, 500);
    }
  }, [authLoading, user, hasShownAlert]);

  // Track keyboard visibility and scroll to bottom when keyboard opens
  useEffect(() => {
    const showSubscription = Keyboard.addListener('keyboardWillShow', () => {
      setIsKeyboardVisible(true);
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    });
    const hideSubscription = Keyboard.addListener('keyboardWillHide', () => {
      setIsKeyboardVisible(false);
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  // Fetch today's messages (only if authenticated)
  const { data, isLoading } = useQuery({
    queryKey: ['therapistMessages'],
    queryFn: getTherapistMessages,
    enabled: !!user && !authLoading, // Only fetch if user is authenticated and not loading
    retry: false, // Don't retry on auth errors
  });

  const messages = data?.messages ?? [];

  // Send message mutation
  const sendMutation = useMutation({
    mutationFn: sendTherapistMessage,
    onMutate: async (newMessage) => {
      const optimisticUserMessage: TherapistMessage = {
        id: `temp-${Date.now()}`,
        userId: '',
        role: 'user',
        content: newMessage,
        createdAt: new Date().toISOString(),
      };

      queryClient.setQueryData(['therapistMessages'], (old: any) => ({
        messages: [...(old?.messages ?? []), optimisticUserMessage],
      }));

      setMessage('');
      setIsAiTyping(true);

      return { optimisticUserMessage };
    },
    onSuccess: (result, _, context) => {
      sessionMessageCount.current += 1;
      queryClient.setQueryData(['therapistMessages'], (old: any) => {
        const filtered = (old?.messages ?? []).filter(
          (m: TherapistMessage) => m.id !== context?.optimisticUserMessage.id
        );
        return {
          messages: [...filtered, result.userMessage, result.aiMessage],
        };
      });
      setIsAiTyping(false);
    },
    onError: (error, _, context) => {
      console.error('❌ Therapist message error:', error);
      console.error('Error details:', {
        message: error.message,
        name: error.name,
        stack: error.stack,
      });
      queryClient.setQueryData(['therapistMessages'], (old: any) => ({
        messages: (old?.messages ?? []).filter(
          (m: TherapistMessage) => m.id !== context?.optimisticUserMessage.id
        ),
      }));
      setIsAiTyping(false);
    },
  });

  // Scroll to bottom on initial load
  useEffect(() => {
    if (!isLoading && messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: false });
      }, 100);
    }
  }, [isLoading]);

  // Scroll to bottom when new messages arrive or AI typing
  useEffect(() => {
    if (messages.length > 0 || isAiTyping) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages.length, isAiTyping]);

  const handleSend = () => {
    if (message.trim().length === 0 || sendMutation.isPending) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    sendMutation.mutate(message.trim());
  };

  const handleQuickResponse = (quickMessage: string) => {
    if (sendMutation.isPending) return;
    sendMutation.mutate(quickMessage);
  };

  const handleSwitchToTyping = () => {
    // Fade out quick responses, fade in input
    quickResponseOpacity.value = withTiming(0, { duration: 200 });
    inputOpacity.value = withTiming(1, { duration: 200 });
    setTimeout(() => setShowQuickResponses(false), 200);
  };

  // Animated styles
  const inputAnimatedStyle = useAnimatedStyle(() => ({
    opacity: inputOpacity.value,
  }));

  const quickResponseAnimatedStyle = useAnimatedStyle(() => ({
    opacity: quickResponseOpacity.value,
  }));

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (sessionMessageCount.current > 0) {
      mixpanelService.trackTherapistSession(sessionMessageCount.current);
    }
    router.back();
  };

  const renderMessage = ({ item }: { item: TherapistMessage }) => {
    const isUser = item.role === 'user';
    return (
      <View style={[styles.messageBubble, isUser ? styles.userBubble : styles.aiBubble]}>
        <Text style={[styles.messageText, isUser && styles.userMessageText]}>
          {item.content}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color={brandColors.text} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Lessly</Text>
          <Text style={styles.headerSubtitle}>Your Smokeless Therapist</Text>
        </View>
        <View style={styles.backButton} />
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior="padding"
        keyboardVerticalOffset={0}
      >
        {/* Messages */}
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={brandColors.primary} />
          </View>
        ) : messages.length === 0 ? (
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={styles.emptyContainer}>
              <Ionicons name="chatbubbles-outline" size={64} color={brandColors.border} />
              <Text style={styles.emptyTitle}>Hey there</Text>
              <Text style={styles.emptyText}>
                I'm Lessly. Tell me what's on your mind — cravings, stress, whatever it is. I'm here.
              </Text>
            </View>
          </TouchableWithoutFeedback>
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            renderItem={renderMessage}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.messagesList}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
            ListFooterComponent={
              isAiTyping ? (
                <View style={[styles.messageBubble, styles.aiBubble, styles.typingBubble]}>
                  <TypingDots />
                </View>
              ) : null
            }
          />
        )}

        {/* Input / Quick Responses */}
        {showQuickResponses ? (
          <Animated.View style={quickResponseAnimatedStyle}>
            <QuickResponseGrid
              onSelectResponse={handleQuickResponse}
              onSwitchToTyping={handleSwitchToTyping}
              disabled={sendMutation.isPending}
            />
          </Animated.View>
        ) : (
          <Animated.View style={[
            styles.inputContainer,
            !isKeyboardVisible && { paddingBottom: Math.max(insets.bottom, 12) },
            inputAnimatedStyle,
          ]}>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.input}
                placeholder="What's on your mind?"
                placeholderTextColor="#9CA3AF"
                value={message}
                onChangeText={setMessage}
                multiline
                maxLength={1000}
                editable={!sendMutation.isPending}
              />
              <TouchableOpacity
                style={[
                  styles.sendButton,
                  (message.trim().length > 0 && !sendMutation.isPending) && styles.sendButtonActive,
                ]}
                onPress={handleSend}
                disabled={message.trim().length === 0 || sendMutation.isPending}
              >
                {sendMutation.isPending ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Ionicons
                    name="send"
                    size={20}
                    color={message.trim().length > 0 ? '#FFFFFF' : '#9CA3AF'}
                  />
                )}
              </TouchableOpacity>
            </View>
          </Animated.View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: brandColors.background,
  },
  keyboardAvoid: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: brandColors.border,
    backgroundColor: brandColors.background,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 600,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
  },
  headerSubtitle: {
    fontSize: 12,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.textSecondary,
    marginTop: 2,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 24,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  messagesList: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  messageBubble: {
    maxWidth: '80%',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 18,
    marginBottom: 10,
  },
  userBubble: {
    backgroundColor: brandColors.primary,
    alignSelf: 'flex-end',
    borderBottomRightRadius: 4,
  },
  aiBubble: {
    backgroundColor: brandColors.white,
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: brandColors.border,
    shadowColor: brandColors.border,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 1,
  },
  messageText: {
    fontSize: 15,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.text,
    lineHeight: 22,
  },
  userMessageText: {
    color: brandColors.white,
  },
  inputContainer: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: brandColors.white,
    borderTopWidth: 1,
    borderTopColor: brandColors.border,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: brandColors.background,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: brandColors.border,
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.text,
    maxHeight: 100,
    paddingVertical: 8,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: brandColors.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  sendButtonActive: {
    backgroundColor: brandColors.primary,
  },
  typingBubble: {
    marginBottom: 0,
  },
});
