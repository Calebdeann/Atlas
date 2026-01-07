import React from 'react';
import {
  StyleSheet,
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import SafeAreaView from '@/components/SafeAreaView';
import { Ionicons } from '@expo/vector-icons';
import { theme, brandColors } from '@/constants/theme';
import { getCommunityPosts, togglePostLike, CommunityPost } from '@/lib/api';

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

export default function CommunityScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['communityPosts'],
    queryFn: () => getCommunityPosts(),
  });

  const likeMutation = useMutation({
    mutationFn: togglePostLike,
    onMutate: async (postId) => {
      await queryClient.cancelQueries({ queryKey: ['communityPosts'] });
      const previous = queryClient.getQueryData(['communityPosts']);

      queryClient.setQueryData(['communityPosts'], (old: any) => ({
        ...old,
        posts: old?.posts?.map((p: CommunityPost) =>
          p.id === postId
            ? { ...p, hasLiked: !p.hasLiked, likeCount: p.hasLiked ? p.likeCount - 1 : p.likeCount + 1 }
            : p
        ),
      }));

      return { previous };
    },
    onError: (_, __, context) => {
      queryClient.setQueryData(['communityPosts'], context?.previous);
    },
  });

  const handleLike = (postId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    likeMutation.mutate(postId);
  };

  const handlePostPress = (postId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`/post/${postId}`);
  };

  const handleCompose = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push('/compose');
  };

  const posts = data?.posts ?? [];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Community</Text>
            <Text style={styles.headerSubtitle}>Support other Smokeless users</Text>
          </View>
          <TouchableOpacity style={styles.composeButton} onPress={handleCompose}>
            <Ionicons name="add" size={28} color={brandColors.white} />
          </TouchableOpacity>
        </View>

        {/* Info Banner */}
        <View style={styles.infoBanner}>
          <Ionicons name="people" size={24} color={brandColors.primary} />
          <View style={styles.infoBannerContent}>
            <Text style={styles.infoBannerTitle}>{posts.length} posts</Text>
            <Text style={styles.infoBannerSubtitle}>Supporting each other to stay smoke-free</Text>
          </View>
        </View>

        {/* Posts */}
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={brandColors.primary} />
          </View>
        ) : posts.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="chatbubbles-outline" size={64} color={brandColors.border} />
            <Text style={styles.emptyTitle}>No posts yet</Text>
            <Text style={styles.emptyText}>Be the first to share your journey!</Text>
          </View>
        ) : (
          <ScrollView
            style={styles.messagesContainer}
            contentContainerStyle={styles.messagesContentContainer}
            refreshControl={
              <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={brandColors.primary} />
            }
          >
            {posts.map((post) => (
              <TouchableOpacity
                key={post.id}
                style={styles.messageCard}
                onPress={() => handlePostPress(post.id)}
                activeOpacity={0.7}
              >
                <View style={styles.messageHeader}>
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
                    <Text style={styles.messageTime}>{formatTimeAgo(post.createdAt)}</Text>
                  </View>
                </View>
                <Text style={styles.messageText} numberOfLines={4}>
                  {post.content}
                </Text>
                <View style={styles.messageActions}>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={(e) => {
                      e.stopPropagation();
                      handleLike(post.id);
                    }}
                  >
                    <Ionicons
                      name={post.hasLiked ? 'heart' : 'heart-outline'}
                      size={20}
                      color={post.hasLiked ? theme.common.error : brandColors.textSecondary}
                    />
                    <Text style={[styles.actionText, post.hasLiked && styles.actionTextActive]}>
                      {post.likeCount}
                    </Text>
                  </TouchableOpacity>
                  <View style={styles.actionButton}>
                    <Ionicons name="chatbubble-outline" size={20} color={brandColors.textSecondary} />
                    <Text style={styles.actionText}>{post.replyCount}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </View>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: brandColors.background,
  },
  headerTitle: {
    fontSize: 32,
    fontFamily: theme.typography.fontFamilyBold,
    fontWeight: '600',
    color: brandColors.text,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.textSecondary,
  },
  composeButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: brandColors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#0A0C0F',
    shadowColor: '#0A0C0F',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: brandColors.white,
    marginHorizontal: 20,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: brandColors.border,
  },
  infoBannerContent: {
    flex: 1,
    marginLeft: 12,
  },
  infoBannerTitle: {
    fontSize: 16,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
    marginBottom: 2,
  },
  infoBannerSubtitle: {
    fontSize: 14,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.textSecondary,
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
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContentContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  messageCard: {
    backgroundColor: brandColors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: brandColors.border,
    shadowColor: brandColors.border,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  userAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  userInitial: {
    fontSize: 18,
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
    fontSize: 16,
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
  messageTime: {
    fontSize: 13,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.textSecondary,
  },
  messageText: {
    fontSize: 15,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.text,
    lineHeight: 22,
    marginBottom: 12,
  },
  messageActions: {
    flexDirection: 'row',
    gap: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionText: {
    fontSize: 14,
    fontFamily: theme.typography.fontFamilyMedium,
    color: brandColors.textSecondary,
    marginLeft: 6,
  },
  actionTextActive: {
    color: theme.common.error,
  },
  comingSoonBanner: {
    backgroundColor: brandColors.white,
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    marginTop: 12,
    borderWidth: 2,
    borderColor: brandColors.border,
    shadowColor: brandColors.border,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  comingSoonTitle: {
    fontSize: 20,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
    marginTop: 16,
    marginBottom: 8,
  },
  comingSoonText: {
    fontSize: 15,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
});
