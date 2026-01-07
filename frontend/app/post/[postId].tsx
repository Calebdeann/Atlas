import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert,
  Keyboard,
  RefreshControl,
  Image,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { Ionicons } from '@expo/vector-icons';
import { theme, brandColors } from '@/constants/theme';
import {
  getCommunityPost,
  createCommunityReply,
  togglePostLike,
  toggleReplyLike,
  CommunityPost,
  CommunityReply,
} from '@/lib/api';

const MAX_REPLY_LENGTH = 300;
const AVATAR_COLORS = ['#E9D5FF', '#FEF4D1', '#EAF3F7', '#FECACA', '#D1FAE5', '#FED7AA'];

function getAvatarColor(userId: string): string {
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = userId.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

export default function PostDetailScreen() {
  const router = useRouter();
  const { postId } = useLocalSearchParams<{ postId: string }>();
  const queryClient = useQueryClient();
  const insets = useSafeAreaInsets();
  const [reply, setReply] = useState('');
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  // Track keyboard visibility
  useEffect(() => {
    const showSubscription = Keyboard.addListener('keyboardWillShow', () => {
      setIsKeyboardVisible(true);
    });
    const hideSubscription = Keyboard.addListener('keyboardWillHide', () => {
      setIsKeyboardVisible(false);
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['communityPost', postId],
    queryFn: async () => {
      const queryStart = Date.now();
      console.log(`[PostDetail] 🔄 useQuery starting for postId: ${postId}`);
      const result = await getCommunityPost(postId!);
      console.log(`[PostDetail] ✅ useQuery completed in ${Date.now() - queryStart}ms`);
      return result;
    },
    enabled: !!postId,
  });

  const handleRefresh = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    refetch();
  };

  const replyMutation = useMutation({
    mutationFn: (content: string) => createCommunityReply(postId!, content),
    onMutate: async (newReply) => {
      await queryClient.cancelQueries({ queryKey: ['communityPost', postId] });
      const previous = queryClient.getQueryData(['communityPost', postId]);

      const optimisticReply: CommunityReply = {
        id: `temp-${Date.now()}`,
        content: newReply,
        likeCount: 0,
        hasLiked: false,
        createdAt: new Date().toISOString(),
        user: {
          id: '',
          username: 'You',
        },
        daysSmokeFree: 0,
      };

      queryClient.setQueryData(['communityPost', postId], (old: any) => ({
        ...old,
        replies: [...(old?.replies ?? []), optimisticReply],
      }));

      setReply('');

      return { previous, optimisticReply };
    },
    onSuccess: (result, _, context) => {
      queryClient.setQueryData(['communityPost', postId], (old: any) => {
        const filtered = (old?.replies ?? []).filter(
          (r: CommunityReply) => r.id !== context?.optimisticReply.id
        );
        return {
          ...old,
          replies: [...filtered, result.reply],
          post: {
            ...old.post,
            replyCount: old.post.replyCount + 1,
          },
        };
      });
      queryClient.invalidateQueries({ queryKey: ['communityPosts'] });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    },
    onError: (error: Error, _, context) => {
      queryClient.setQueryData(['communityPost', postId], (old: any) => ({
        ...old,
        replies: (old?.replies ?? []).filter(
          (r: CommunityReply) => r.id !== context?.optimisticReply.id
        ),
      }));
      Alert.alert('Error', error.message);
    },
  });

  const postLikeMutation = useMutation({
    mutationFn: () => togglePostLike(postId!),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ['communityPost', postId] });
      const previous = queryClient.getQueryData(['communityPost', postId]);

      queryClient.setQueryData(['communityPost', postId], (old: any) => ({
        ...old,
        post: {
          ...old.post,
          hasLiked: !old.post.hasLiked,
          likeCount: old.post.hasLiked ? old.post.likeCount - 1 : old.post.likeCount + 1,
        },
      }));

      return { previous };
    },
    onError: (_, __, context) => {
      queryClient.setQueryData(['communityPost', postId], context?.previous);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['communityPosts'] });
    },
  });

  const replyLikeMutation = useMutation({
    mutationFn: toggleReplyLike,
    onMutate: async (replyId) => {
      await queryClient.cancelQueries({ queryKey: ['communityPost', postId] });
      const previous = queryClient.getQueryData(['communityPost', postId]);

      queryClient.setQueryData(['communityPost', postId], (old: any) => ({
        ...old,
        replies: old.replies.map((r: CommunityReply) =>
          r.id === replyId
            ? { ...r, hasLiked: !r.hasLiked, likeCount: r.hasLiked ? r.likeCount - 1 : r.likeCount + 1 }
            : r
        ),
      }));

      return { previous };
    },
    onError: (_, __, context) => {
      queryClient.setQueryData(['communityPost', postId], context?.previous);
    },
  });

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  };

  const handleSendReply = () => {
    if (reply.trim().length === 0 || replyMutation.isPending) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    replyMutation.mutate(reply.trim());
  };

  const handlePostLike = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    postLikeMutation.mutate();
  };

  const handleReplyLike = (replyId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    replyLikeMutation.mutate(replyId);
  };

  const handleUserPress = (userId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`/user/${userId}`);
  };

  const post = data?.post;
  const replies = data?.replies ?? [];

  useEffect(() => {
    if (replies.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [replies.length]);

  const renderInputBar = () => (
    <View style={styles.inputWrapper}>
      <TextInput
        style={styles.input}
        placeholder="Write a reply..."
        placeholderTextColor={brandColors.textSecondary}
        value={reply}
        onChangeText={setReply}
        multiline
        maxLength={MAX_REPLY_LENGTH}
        editable={!replyMutation.isPending}
      />
      <TouchableOpacity
        style={[styles.sendButton, reply.trim().length > 0 && styles.sendButtonActive]}
        onPress={handleSendReply}
        disabled={reply.trim().length === 0}
      >
        <Ionicons
          name="send"
          size={20}
          color={reply.trim().length > 0 ? '#FFFFFF' : '#9CA3AF'}
        />
      </TouchableOpacity>
    </View>
  );

  const renderHeader = () => {
    if (!post) return null;

    return (
      <View style={styles.postContainer}>
        <TouchableOpacity style={styles.postHeader} onPress={() => handleUserPress(post.user.id)}>
          {post.user.profilePictureUrl ? (
            <Image
              source={{ uri: post.user.profilePictureUrl }}
              style={styles.userAvatar}
              resizeMode="cover"
            />
          ) : (
            <View style={[styles.userAvatar, { backgroundColor: getAvatarColor(post.user.id) }]}>
              <Text style={styles.userInitial}>{post.user.username.charAt(0).toUpperCase()}</Text>
            </View>
          )}
          <View style={styles.userInfo}>
            <View style={styles.userNameRow}>
              <Text style={styles.userName}>{post.user.username}</Text>
              <View style={styles.dayBadge}>
                <Text style={styles.dayBadgeText}>Day {post.daysSmokeFree}</Text>
              </View>
            </View>
            <Text style={styles.postTime}>{formatTimeAgo(post.createdAt)}</Text>
          </View>
        </TouchableOpacity>
        <Text style={styles.postContent}>{post.content}</Text>
        <View style={styles.postActions}>
          <TouchableOpacity style={styles.actionButton} onPress={handlePostLike}>
            <Ionicons
              name={post.hasLiked ? 'heart' : 'heart-outline'}
              size={22}
              color={post.hasLiked ? theme.common.error : brandColors.textSecondary}
            />
            <Text style={[styles.actionText, post.hasLiked && styles.actionTextActive]}>
              {post.likeCount}
            </Text>
          </TouchableOpacity>
          <View style={styles.actionButton}>
            <Ionicons name="chatbubble-outline" size={22} color={brandColors.textSecondary} />
            <Text style={styles.actionText}>{post.replyCount}</Text>
          </View>
        </View>

        {/* Replies header */}
        {replies.length > 0 && (
          <View style={styles.repliesHeader}>
            <Text style={styles.repliesTitle}>Replies</Text>
          </View>
        )}
      </View>
    );
  };

  const renderReply = ({ item }: { item: CommunityReply }) => {
    const isPending = item.id.startsWith('temp-');

    return (
      <View style={[styles.replyCard, isPending && styles.replyCardPending]}>
        <TouchableOpacity style={styles.replyHeader} onPress={() => handleUserPress(item.user.id)} disabled={isPending}>
          {item.user.profilePictureUrl ? (
            <Image
              source={{ uri: item.user.profilePictureUrl }}
              style={styles.replyAvatar}
              resizeMode="cover"
            />
          ) : (
            <View style={[styles.replyAvatar, { backgroundColor: getAvatarColor(item.user.id) }]}>
              <Text style={styles.replyInitial}>{item.user.username.charAt(0).toUpperCase()}</Text>
            </View>
          )}
          <View style={styles.replyUserInfo}>
            <View style={styles.replyNameRow}>
              <Text style={styles.replyUserName}>{item.user.username}</Text>
              <View style={styles.replyDayBadge}>
                <Text style={styles.replyDayBadgeText}>Day {item.daysSmokeFree}</Text>
              </View>
            </View>
            <Text style={styles.replyTime}>{formatTimeAgo(item.createdAt)}</Text>
          </View>
        </TouchableOpacity>
        <View style={styles.replyContentRow}>
          <Text style={styles.replyContent}>{item.content}</Text>
          {isPending && (
            <ActivityIndicator size="small" color={brandColors.textSecondary} style={styles.replyLoader} />
          )}
        </View>
        {!isPending && (
          <TouchableOpacity style={styles.replyLikeButton} onPress={() => handleReplyLike(item.id)}>
            <Ionicons
              name={item.hasLiked ? 'heart' : 'heart-outline'}
              size={18}
              color={item.hasLiked ? theme.common.error : brandColors.textSecondary}
            />
            <Text style={[styles.replyLikeText, item.hasLiked && styles.replyLikeTextActive]}>
              {item.likeCount}
            </Text>
          </TouchableOpacity>
        )}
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
        <Text style={styles.headerTitle}>Post</Text>
        <View style={styles.backButton} />
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior="padding"
        keyboardVerticalOffset={0}
      >
        {/* Content */}
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={brandColors.primary} />
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={replies}
            renderItem={renderReply}
            keyExtractor={(item) => item.id}
            ListHeaderComponent={renderHeader}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={isRefetching}
                onRefresh={handleRefresh}
                tintColor={brandColors.primary}
                colors={[brandColors.primary]}
              />
            }
          />
        )}

        {/* Input */}
        <View style={[
          styles.inputContainer,
          !isKeyboardVisible && { paddingBottom: Math.max(insets.bottom, 12) }
        ]}>
          {renderInputBar()}
        </View>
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
    borderBottomWidth: 2,
    borderBottomColor: brandColors.border,
    backgroundColor: brandColors.background,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingBottom: 20,
  },
  postContainer: {
    backgroundColor: brandColors.white,
    padding: 20,
    marginBottom: 8,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  userAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  userInitial: {
    fontSize: 20,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
  },
  userInfo: {
    flex: 1,
  },
  userNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  userName: {
    fontSize: 17,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
    marginRight: 8,
  },
  dayBadge: {
    backgroundColor: brandColors.background,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: brandColors.border,
  },
  dayBadgeText: {
    fontSize: 12,
    fontFamily: theme.typography.fontFamilyMedium,
    color: brandColors.textSecondary,
  },
  postTime: {
    fontSize: 14,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.textSecondary,
  },
  postContent: {
    fontSize: 17,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.text,
    lineHeight: 26,
    marginBottom: 16,
  },
  postActions: {
    flexDirection: 'row',
    gap: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: brandColors.border,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionText: {
    fontSize: 15,
    fontFamily: theme.typography.fontFamilyMedium,
    color: brandColors.textSecondary,
    marginLeft: 6,
  },
  actionTextActive: {
    color: theme.common.error,
  },
  repliesHeader: {
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: brandColors.border,
  },
  repliesTitle: {
    fontSize: 16,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
  },
  replyCard: {
    backgroundColor: brandColors.white,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: brandColors.border,
  },
  replyCardPending: {
    opacity: 0.6,
  },
  replyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  replyAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  replyInitial: {
    fontSize: 14,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
  },
  replyUserInfo: {
    flex: 1,
  },
  replyNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 1,
  },
  replyUserName: {
    fontSize: 15,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
    marginRight: 6,
  },
  replyDayBadge: {
    backgroundColor: brandColors.background,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: brandColors.border,
  },
  replyDayBadgeText: {
    fontSize: 11,
    fontFamily: theme.typography.fontFamilyMedium,
    color: brandColors.textSecondary,
  },
  replyTime: {
    fontSize: 13,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.textSecondary,
  },
  replyContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  replyContent: {
    flex: 1,
    fontSize: 15,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.text,
    lineHeight: 22,
  },
  replyLoader: {
    marginLeft: 8,
  },
  replyLikeButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  replyLikeText: {
    fontSize: 14,
    fontFamily: theme.typography.fontFamilyMedium,
    color: brandColors.textSecondary,
    marginLeft: 4,
  },
  replyLikeTextActive: {
    color: theme.common.error,
  },
  inputContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: brandColors.white,
    borderTopWidth: 2,
    borderTopColor: brandColors.border,
  },
  accessoryContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: brandColors.white,
    borderTopWidth: 2,
    borderTopColor: brandColors.border,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: brandColors.background,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 2,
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
});
