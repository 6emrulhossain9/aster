import "server-only";

import { cache } from "react";
import { readData } from "./store";
import type {
  BookmarkCollectionView,
  Comment,
  CommentTarget,
  CommentView,
  Community,
  CommunityView,
  ConversationView,
  DemoData,
  MessageView,
  NotificationView,
  Post,
  PostView,
  Reel,
  ReelView,
  ReportView,
  SearchResults,
  StoryGroup,
  StoryView,
  StudioPoint,
  StudioView,
  Thread,
  ThreadReplyView,
  ThreadView,
  Trend,
  User,
  UserView,
} from "@/lib/types";
import { truncate } from "@/lib/utils";

/** React cache dedupes the snapshot across all queries in one request. */
const snapshot = cache(readData);

export function isFollowing(data: DemoData, viewerId: string, userId: string) {
  return data.follows.some(
    (follow) => follow.followerId === viewerId && follow.followingId === userId,
  );
}

/**
 * Private profiles are visible to themselves and to people they have accepted
 * as followers. Posts and media are never returned to anyone else.
 */
function canViewAuthorContent(
  data: DemoData,
  viewerId: string,
  authorId: string,
) {
  if (authorId === viewerId) return true;
  const author = data.users.find((user) => user.id === authorId);
  if (!author?.settings.privateProfile) return true;
  return data.follows.some(
    (follow) =>
      follow.followerId === viewerId && follow.followingId === authorId,
  );
}

export function toUserView(
  data: DemoData,
  viewerId: string,
  user: User,
): UserView {
  const followers = data.follows.filter((follow) => follow.followingId === user.id);
  const viewerFollowing = data.follows.find(
    (follow) => follow.followerId === viewerId && follow.followingId === user.id,
  );
  const viewerFollowerIds = new Set(
    data.follows
      .filter((follow) => follow.followingId === viewerId)
      .map((follow) => follow.followerId),
  );
  const mutualFollowers = followers.filter((follow) =>
    viewerFollowerIds.has(follow.followerId),
  ).length;

  const viewer = data.users.find((candidate) => candidate.id === viewerId);

  return {
    ...user,
    isFollowing: Boolean(viewerFollowing),
    isFollowedBy: data.follows.some(
      (follow) => follow.followerId === user.id && follow.followingId === viewerId,
    ),
    isOrbit: Boolean(viewerFollowing?.orbit),
    followerCount: user.baseFollowers + followers.length,
    followingCount:
      user.baseFollowing +
      data.follows.filter((follow) => follow.followerId === user.id).length,
    mutualInterests: user.interests.filter((interest) =>
      viewer?.interests.includes(interest),
    ),
    mutualFollowers,
    nowActive: Boolean(
      user.now && new Date(user.now.expiresAt).getTime() > Date.now(),
    ),
  };
}

function getUserOrThrow(data: DemoData, userId: string): User {
  const user = data.users.find((candidate) => candidate.id === userId);
  if (!user) throw new Error(`Unknown user: ${userId}`);
  return user;
}

export function makeCommentView(
  data: DemoData,
  viewerId: string,
  comment: Comment,
  allComments: Comment[],
): CommentView {
  const author = toUserView(data, viewerId, getUserOrThrow(data, comment.authorId));
  const replies = allComments
    .filter((candidate) => candidate.parentId === comment.id)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map((reply) => makeCommentView(data, viewerId, reply, allComments));

  return {
    ...comment,
    author,
    liked: comment.likedBy.includes(viewerId),
    likeCount: comment.baseLikes + comment.likedBy.length,
    replies,
  };
}

export function toCommunityView(
  data: DemoData,
  viewerId: string,
  community: Community,
): CommunityView {
  const members = community.memberIds
    .map((id) => data.users.find((user) => user.id === id))
    .filter((user): user is User => Boolean(user))
    .slice(0, 4)
    .map((user) => toUserView(data, viewerId, user));

  return {
    ...community,
    joined: community.memberIds.includes(viewerId),
    memberCount: community.baseMembers + community.memberIds.length,
    postCount:
      community.basePosts +
      data.posts.filter((post) => post.communityId === community.id).length,
    isModerator: community.moderatorIds.includes(viewerId),
    memberPreviews: members,
  };
}

function buildComments(data: DemoData, viewerId: string, comments: Comment[]) {
  const roots = comments
    .filter((comment) => !comment.parentId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return roots.map((comment) => makeCommentView(data, viewerId, comment, comments));
}

export function toPostView(
  data: DemoData,
  viewerId: string,
  post: Post,
  options: { includeComments?: boolean } = {},
): PostView {
  const allComments = data.comments.filter(
    (comment) => comment.targetType === "post" && comment.targetId === post.id,
  );
  const author = toUserView(data, viewerId, getUserOrThrow(data, post.authorId));
  const community = post.communityId
    ? data.communities.find((candidate) => candidate.id === post.communityId)
    : undefined;
  const pollVote = data.pollVotes.find(
    (vote) => vote.userId === viewerId && vote.postId === post.id,
  )?.optionId;

  return {
    ...post,
    author,
    liked: post.likedBy.includes(viewerId),
    reposted: post.repostedBy.includes(viewerId),
    bookmarked: post.bookmarkedBy.includes(viewerId),
    likeCount: post.baseLikes + post.likedBy.length,
    repostCount: post.baseReposts + post.repostedBy.length,
    bookmarkCount: post.baseBookmarks + post.bookmarkedBy.length,
    commentCount: post.baseComments + allComments.length,
    comments:
      options.includeComments === false
        ? []
        : buildComments(data, viewerId, allComments),
    community: community
      ? toCommunityView(data, viewerId, community)
      : undefined,
    pollVote,
    poll: post.poll
      ? {
          ...post.poll,
          options: post.poll.options.map((option) => ({
            ...option,
            votes:
              option.votes +
              data.pollVotes.filter(
                (vote) => vote.postId === post.id && vote.optionId === option.id,
              ).length,
          })),
        }
      : undefined,
  };
}

function visibleToViewer(data: DemoData, viewerId: string, post: Post) {
  if (!canViewAuthorContent(data, viewerId, post.authorId)) return false;
  if (post.authorId === viewerId) return true;
  if (post.visibility === "public") return true;
  if (post.visibility === "followers") {
    return data.follows.some(
      (follow) =>
        follow.followerId === viewerId && follow.followingId === post.authorId,
    );
  }
  if (post.visibility === "close") {
    return data.follows.some(
      (follow) =>
        follow.followerId === viewerId &&
        follow.followingId === post.authorId &&
        follow.orbit,
    );
  }
  if (post.visibility === "community" && post.communityId) {
    const community = data.communities.find(
      (candidate) => candidate.id === post.communityId,
    );
    return Boolean(community?.memberIds.includes(viewerId));
  }
  return false;
}

export async function getFeed(
  viewerId: string,
  options: {
    tab?: "for-you" | "following";
    authorId?: string;
    communityId?: string;
    tag?: string;
    limit?: number;
    includeComments?: boolean;
  } = {},
): Promise<PostView[]> {
  const data = await snapshot();
  const viewerFollows = new Set(
    data.follows
      .filter((follow) => follow.followerId === viewerId)
      .map((follow) => follow.followingId),
  );

  let posts = data.posts.filter((post) => visibleToViewer(data, viewerId, post));
  if (options.tab === "following") {
    posts = posts.filter(
      (post) =>
        post.authorId === viewerId || viewerFollows.has(post.authorId),
    );
  }
  if (options.authorId) {
    posts = posts.filter((post) => post.authorId === options.authorId);
  }
  if (options.communityId) {
    posts = posts.filter((post) => post.communityId === options.communityId);
  }
  if (options.tag) {
    posts = posts.filter((post) =>
      post.tags.some((tag) => tag.toLowerCase() === options.tag?.toLowerCase()),
    );
  }

  posts.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  if (options.limit) posts = posts.slice(0, options.limit);
  return posts.map((post) =>
    toPostView(data, viewerId, post, {
      includeComments: options.includeComments ?? false,
    }),
  );
}

export async function getPost(
  viewerId: string,
  postId: string,
): Promise<PostView | null> {
  const data = await snapshot();
  const post = data.posts.find((candidate) => candidate.id === postId);
  if (!post || !visibleToViewer(data, viewerId, post)) return null;
  return toPostView(data, viewerId, post, { includeComments: true });
}

export async function getPostsByIds(
  viewerId: string,
  postIds: string[],
): Promise<PostView[]> {
  const data = await snapshot();
  return postIds
    .map((id) => data.posts.find((post) => post.id === id))
    .filter((post): post is Post => Boolean(post))
    .filter((post) => visibleToViewer(data, viewerId, post))
    .map((post) => toPostView(data, viewerId, post));
}

export async function getComments(
  viewerId: string,
  targetType: CommentTarget,
  targetId: string,
): Promise<CommentView[]> {
  const data = await snapshot();
  const comments = data.comments.filter(
    (comment) =>
      comment.targetType === targetType && comment.targetId === targetId,
  );
  return buildComments(data, viewerId, comments);
}

export async function getStoryGroups(viewerId: string): Promise<StoryGroup[]> {
  const data = await snapshot();
  const byAuthor = new Map<string, StoryView[]>();

  for (const story of data.stories) {
    if (!canViewAuthorContent(data, viewerId, story.authorId)) continue;
    const author = toUserView(
      data,
      viewerId,
      getUserOrThrow(data, story.authorId),
    );
    const view: StoryView = {
      ...story,
      author,
      viewed: story.viewedBy.includes(viewerId),
      viewCount: story.baseViews + story.viewedBy.length,
      reactionCount: story.baseReactions + story.reactedBy.length,
    };
    const list = byAuthor.get(story.authorId) ?? [];
    list.push(view);
    byAuthor.set(story.authorId, list);
  }

  const groups = [...byAuthor.values()].map((stories) => {
    const sorted = stories.sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    );
    return {
      author: sorted[0].author,
      stories: sorted,
      allViewed: sorted.every((story) => story.viewed),
      hasUnseen: sorted.some((story) => !story.viewed),
    } satisfies StoryGroup;
  });

  return groups.sort((a, b) => {
    if (a.author.id === viewerId) return -1;
    if (b.author.id === viewerId) return 1;
    if (a.hasUnseen !== b.hasUnseen) return a.hasUnseen ? -1 : 1;
    return a.author.name.localeCompare(b.author.name);
  });
}

export async function getReels(viewerId: string): Promise<ReelView[]> {
  const data = await snapshot();
  return [...data.reels]
    .filter((reel) => canViewAuthorContent(data, viewerId, reel.authorId))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((reel) => toReelView(data, viewerId, reel));
}

export function toReelView(
  data: DemoData,
  viewerId: string,
  reel: Reel,
): ReelView {
  const reelsComments = data.comments.filter(
    (comment) => comment.targetType === "reel" && comment.targetId === reel.id,
  );
  return {
    ...reel,
    author: toUserView(
      data,
      viewerId,
      getUserOrThrow(data, reel.authorId),
    ),
    liked: reel.likedBy.includes(viewerId),
    saved: reel.savedBy.includes(viewerId),
    likeCount: reel.baseLikes + reel.likedBy.length,
    commentCount: reel.baseComments + reelsComments.length,
    saveCount: reel.baseSaves + reel.savedBy.length,
  };
}

export async function getReelComments(
  viewerId: string,
  reelId: string,
): Promise<CommentView[]> {
  return getComments(viewerId, "reel", reelId);
}

export async function getCommunities(
  viewerId: string,
): Promise<CommunityView[]> {
  const data = await snapshot();
  return data.communities
    .map((community) => toCommunityView(data, viewerId, community))
    .sort((a, b) => b.memberCount - a.memberCount);
}

export async function getCommunityBySlug(
  slug: string,
  viewerId: string,
): Promise<CommunityView | null> {
  const data = await snapshot();
  const community = data.communities.find(
    (candidate) => candidate.slug === slug,
  );
  return community ? toCommunityView(data, viewerId, community) : null;
}

export async function getJoinedCommunities(
  viewerId: string,
): Promise<CommunityView[]> {
  const data = await snapshot();
  return data.communities
    .filter((community) => community.memberIds.includes(viewerId))
    .map((community) => toCommunityView(data, viewerId, community));
}

export async function getThreads(
  communityId: string | undefined,
  viewerId: string,
): Promise<ThreadView[]> {
  const data = await snapshot();
  const threads = data.threads
    .filter((thread) => !communityId || thread.communityId === communityId)
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.lastActivityAt.localeCompare(a.lastActivityAt);
    });
  return threads.map((thread) => toThreadView(data, viewerId, thread));
}

function toThreadView(
  data: DemoData,
  viewerId: string,
  thread: Thread,
): ThreadView {
  const community = data.communities.find(
    (candidate) => candidate.id === thread.communityId,
  );
  const forum = community?.forums.find(
    (candidate) => candidate.id === thread.forumId,
  );
  if (!community || !forum) throw new Error(`Invalid thread forum: ${thread.id}`);
  const replies = data.threadReplies.filter(
    (reply) => reply.threadId === thread.id,
  );
  const replyViews: ThreadReplyView[] = replies
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map((reply) => ({
      ...reply,
      author: toUserView(
        data,
        viewerId,
        getUserOrThrow(data, reply.authorId),
      ),
      liked: reply.likedBy.includes(viewerId),
      likeCount: reply.baseLikes + reply.likedBy.length,
    }));

  return {
    ...thread,
    author: toUserView(data, viewerId, getUserOrThrow(data, thread.authorId)),
    community: toCommunityView(data, viewerId, community),
    forum,
    replyCount: thread.baseReplies + replyViews.length,
    replies: replyViews,
  };
}

export async function getThread(
  threadId: string,
  viewerId: string,
): Promise<ThreadView | null> {
  const data = await snapshot();
  const thread = data.threads.find((candidate) => candidate.id === threadId);
  return thread ? toThreadView(data, viewerId, thread) : null;
}

export async function getUserByHandle(handle: string): Promise<User | null> {
  const data = await snapshot();
  return (
    data.users.find(
      (user) => user.handle.toLowerCase() === handle.toLowerCase(),
    ) ?? null
  );
}

export async function getUserById(userId: string): Promise<User | null> {
  const data = await snapshot();
  return data.users.find((user) => user.id === userId) ?? null;
}

export async function getUserView(
  viewerId: string,
  userId: string,
): Promise<UserView | null> {
  const data = await snapshot();
  const user = data.users.find((candidate) => candidate.id === userId);
  return user ? toUserView(data, viewerId, user) : null;
}

export async function getUserViewByHandle(
  handle: string,
  viewerId: string,
): Promise<UserView | null> {
  const data = await snapshot();
  const user = data.users.find(
    (candidate) => candidate.handle.toLowerCase() === handle.toLowerCase(),
  );
  return user ? toUserView(data, viewerId, user) : null;
}

export async function getFollowers(
  viewerId: string,
  userId: string,
): Promise<UserView[]> {
  const data = await snapshot();
  return data.follows
    .filter((follow) => follow.followingId === userId)
    .map((follow) => data.users.find((user) => user.id === follow.followerId))
    .filter((user): user is User => Boolean(user))
    .map((user) => toUserView(data, viewerId, user));
}

export async function getFollowing(
  viewerId: string,
  userId: string,
): Promise<UserView[]> {
  const data = await snapshot();
  return data.follows
    .filter((follow) => follow.followerId === userId)
    .map((follow) => data.users.find((user) => user.id === follow.followingId))
    .filter((user): user is User => Boolean(user))
    .map((user) => toUserView(data, viewerId, user));
}

function buildMessageView(
  data: DemoData,
  viewerId: string,
  message: (typeof data.messages)[number],
) {
  const conversation = data.conversations.find(
    (candidate) => candidate.id === message.conversationId,
  );
  const otherReads = conversation
    ? conversation.memberIds
        .filter((memberId) => memberId !== message.senderId)
        .map((memberId) => conversation.reads[memberId] ?? "")
    : [];
  const receiptsEnabled = conversation
    ? conversation.memberIds.every((memberId) => {
        const member = data.users.find((user) => user.id === memberId);
        return member?.settings.readReceipts ?? true;
      })
    : false;
  const view: MessageView = {
    ...message,
    sender: toUserView(
      data,
      viewerId,
      getUserOrThrow(data, message.senderId),
    ),
    mine: message.senderId === viewerId,
    readByOthers:
      receiptsEnabled &&
      otherReads.every((readAt) => readAt && readAt >= message.createdAt),
  };
  return view;
}

export async function getConversations(
  viewerId: string,
): Promise<ConversationView[]> {
  const data = await snapshot();
  const conversations = data.conversations.filter((conversation) =>
    conversation.memberIds.includes(viewerId),
  );

  return conversations
    .map((conversation) => {
      const messages = data.messages
        .filter((message) => message.conversationId === conversation.id)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      const last = messages.at(-1);
      const members = conversation.memberIds
        .map((id) => data.users.find((user) => user.id === id))
        .filter((user): user is User => Boolean(user))
        .map((user) => toUserView(data, viewerId, user));
      const other = members.find((member) => member.id !== viewerId);
      const readAt = conversation.reads[viewerId] ?? "";
      const unread = messages.filter(
        (message) =>
          message.senderId !== viewerId && message.createdAt > readAt,
      ).length;

      const view: ConversationView = {
        ...conversation,
        members,
        other,
        lastMessage: last
          ? buildMessageView(data, viewerId, last)
          : undefined,
        lastMessagePreview: last
          ? last.type === "image"
            ? "Sent a photo"
            : last.type === "voice"
              ? "Sent a voice note"
              : last.type === "call"
                ? "Call ended"
                : last.body
          : "Say hello",
        lastMessageAt: last?.createdAt ?? conversation.createdAt,
        unread,
        muted: conversation.mutedBy.includes(viewerId),
        isRequest: conversation.requestFor === viewerId,
      };
      return view;
    })
    .sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt));
}

export async function getConversation(
  conversationId: string,
  viewerId: string,
): Promise<ConversationView | null> {
  const conversations = await getConversations(viewerId);
  return (
    conversations.find((conversation) => conversation.id === conversationId) ??
    null
  );
}

export async function getConversationMessages(
  conversationId: string,
  viewerId: string,
): Promise<MessageView[]> {
  const data = await snapshot();
  const conversation = data.conversations.find(
    (candidate) =>
      candidate.id === conversationId &&
      candidate.memberIds.includes(viewerId),
  );
  if (!conversation) return [];
  return data.messages
    .filter((message) => message.conversationId === conversationId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map((message) => buildMessageView(data, viewerId, message));
}

export async function getNotifications(
  viewerId: string,
): Promise<NotificationView[]> {
  const data = await snapshot();
  return data.notifications
    .filter((notification) => notification.userId === viewerId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((notification) => ({
      ...notification,
      actor: notification.actorId
        ? toUserView(
            data,
            viewerId,
            getUserOrThrow(data, notification.actorId),
          )
        : undefined,
    }));
}

export async function getUnreadCounts(viewerId: string) {
  const data = await snapshot();
  const notifications = data.notifications.filter(
    (notification) =>
      notification.userId === viewerId && !notification.read,
  ).length;
  const conversations = await getConversations(viewerId);
  const messages = conversations.reduce(
    (total, conversation) => total + conversation.unread,
    0,
  );
  return { notifications, messages };
}

export async function getBookmarkData(viewerId: string) {
  const data = await snapshot();
  const allSavedPosts = data.posts
    .filter((post) => post.bookmarkedBy.includes(viewerId))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((post) => toPostView(data, viewerId, post));

  const collections: BookmarkCollectionView[] = data.collections
    .filter((collection) => collection.userId === viewerId)
    .map((collection) => {
      const entries = data.bookmarkEntries.filter(
        (entry) =>
          entry.userId === viewerId && entry.collectionId === collection.id,
      );
      const posts = entries
        .map((entry) => data.posts.find((post) => post.id === entry.postId))
        .filter((post): post is Post => Boolean(post))
        .map((post) => toPostView(data, viewerId, post));
      return { ...collection, count: posts.length, posts };
    });

  return {
    allSavedPosts,
    collections,
    collectionsForPicker: collections.map((collection) => ({
      id: collection.id,
      name: collection.name,
    })),
    bookmarkEntries: data.bookmarkEntries.filter(
      (entry) => entry.userId === viewerId,
    ),
  };
}

function collectTrends(data: DemoData): Trend[] {
  const counts = new Map<string, number>();
  for (const post of data.posts) {
    for (const tag of post.tags) {
      const label = tag.trim().toLowerCase();
      if (!label) continue;
      counts.set(label, (counts.get(label) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([label, posts]) => ({
      id: `tag_${label}`,
      label,
      category: "Topic",
      posts,
      delta: 0,
    }))
    .sort((a, b) => b.posts - a.posts);
}

export async function getTrends(): Promise<Trend[]> {
  const data = await snapshot();
  return collectTrends(data);
}

export async function getNowUsers(
  viewerId: string,
  limit = 3,
): Promise<UserView[]> {
  const data = await snapshot();
  const now = Date.now();
  return data.users
    .filter(
      (user) =>
        user.id !== viewerId &&
        Boolean(user.now) &&
        new Date(user.now?.expiresAt ?? 0).getTime() > now,
    )
    .slice(0, limit)
    .map((user) => toUserView(data, viewerId, user));
}

export async function getSuggestedUsers(
  viewerId: string,
  limit = 3,
): Promise<UserView[]> {
  const data = await snapshot();
  const viewer = data.users.find((user) => user.id === viewerId);
  const following = new Set(
    data.follows
      .filter((follow) => follow.followerId === viewerId)
      .map((follow) => follow.followingId),
  );
  return data.users
    .filter((user) => user.id !== viewerId && !following.has(user.id))
    .map((user) => toUserView(data, viewerId, user))
    .sort((a, b) => {
      const aOverlap = a.interests.filter((i) =>
        viewer?.interests.includes(i),
      ).length;
      const bOverlap = b.interests.filter((i) =>
        viewer?.interests.includes(i),
      ).length;
      if (aOverlap !== bOverlap) return bOverlap - aOverlap;
      return b.followerCount - a.followerCount;
    })
    .slice(0, limit);
}

export async function getOnboardingSuggestions(
  viewerId: string,
  limit = 6,
): Promise<UserView[]> {
  return getSuggestedUsers(viewerId, limit);
}

export async function getSearchResults(
  viewerId: string,
  rawQuery: string,
): Promise<SearchResults> {
  const data = await snapshot();
  const query = rawQuery.trim().toLowerCase();
  const matches = (value: string) => value.toLowerCase().includes(query);

  const people = data.users
    .filter(
      (user) =>
        user.id !== viewerId &&
        (matches(user.name) ||
          matches(user.handle) ||
          matches(user.bio) ||
          user.interests.some(matches)),
    )
    .slice(0, 8)
    .map((user) => toUserView(data, viewerId, user));

  const posts = data.posts
    .filter(
      (post) =>
        visibleToViewer(data, viewerId, post) &&
        (matches(post.body) ||
          post.tags.some(matches) ||
          matches(
            data.users.find((user) => user.id === post.authorId)?.name ?? "",
          )),
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 8)
    .map((post) => toPostView(data, viewerId, post));

  const communities = data.communities
    .filter(
      (community) =>
        matches(community.name) ||
        matches(community.tagline) ||
        matches(community.category) ||
        matches(community.description),
    )
    .slice(0, 6)
    .map((community) => toCommunityView(data, viewerId, community));

  const tags = collectTrends(data)
    .filter((trend) => (query ? trend.label.includes(query) : true))
    .slice(0, 8);

  return { people, posts, communities, tags };
}

export async function getStudio(viewerId: string): Promise<StudioView> {
  const data = await snapshot();
  const ownPosts = data.posts
    .filter((post) => post.authorId === viewerId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const postViews = ownPosts.map((post) => toPostView(data, viewerId, post));
  const totalLikes = postViews.reduce((sum, post) => sum + post.likeCount, 0);
  const totalComments = postViews.reduce(
    (sum, post) => sum + post.commentCount,
    0,
  );
  const viewer = data.users.find((user) => user.id === viewerId);
  const followerIds = new Set(
    data.follows
      .filter((follow) => follow.followingId === viewerId)
      .map((follow) => follow.followerId),
  );
  const followerCount = (viewer?.baseFollowers ?? 0) + followerIds.size;
  const compact = (value: number) =>
    new Intl.NumberFormat("en-US", { notation: "compact" }).format(value);

  const ownPostIds = new Set(ownPosts.map((post) => post.id));
  const days = Array.from({ length: 7 }, (_, index) => {
    const day = new Date();
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() - (6 - index));
    return day;
  });
  const chart: StudioPoint[] = days.map((day) => {
    const start = day.getTime();
    const end = start + 24 * 60 * 60 * 1000;
    const value = data.comments.filter((comment) => {
      if (comment.targetType !== "post" || !ownPostIds.has(comment.targetId)) {
        return false;
      }
      const created = new Date(comment.createdAt).getTime();
      return created >= start && created < end;
    }).length;
    return {
      label: new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(day),
      value,
    };
  });

  const audienceInterestCounts = new Map<string, number>();
  for (const user of data.users) {
    if (!followerIds.has(user.id)) continue;
    for (const interest of user.interests) {
      audienceInterestCounts.set(
        interest,
        (audienceInterestCounts.get(interest) ?? 0) + 1,
      );
    }
  }
  const audience = [...audienceInterestCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([label, value]) => ({
      label,
      value: Math.round((value / Math.max(1, followerIds.size)) * 100),
    }));

  return {
    stats: [
      {
        label: "Followers",
        value: compact(followerCount),
        change: null,
        hint: "People following you",
      },
      {
        label: "Likes received",
        value: compact(totalLikes),
        change: null,
        hint: "On your posts",
      },
      {
        label: "Replies",
        value: compact(totalComments),
        change: null,
        hint: "Comments on your posts",
      },
      {
        label: "Posts",
        value: compact(ownPosts.length),
        change: null,
        hint: "Published in your studio",
      },
    ],
    chart,
    topPosts: [...postViews].sort((a, b) => b.likeCount - a.likeCount).slice(0, 3),
    recentPosts: postViews.slice(0, 4),
    audience,
  };
}

export async function getReports(viewerId: string): Promise<ReportView[]> {
  const data = await snapshot();
  const viewer = data.users.find((user) => user.id === viewerId);
  if (!viewer || (viewer.role !== "admin" && viewer.role !== "moderator")) {
    return [];
  }

  return data.reports
    .sort((a, b) => {
      if (a.status !== b.status) return a.status === "open" ? -1 : 1;
      return b.createdAt.localeCompare(a.createdAt);
    })
    .map((report) => {
      const reporter = data.users.find((user) => user.id === report.reporterId);
      let targetLabel: string = report.targetType;
      let targetExcerpt = "";
      let targetHref: string | undefined;

      if (report.targetType === "post") {
        const post = data.posts.find((item) => item.id === report.targetId);
        if (post) {
          targetLabel = "Post";
          targetExcerpt = truncate(post.body, 140);
          targetHref = `/post/${post.id}`;
        }
      } else if (report.targetType === "comment") {
        const comment = data.comments.find(
          (item) => item.id === report.targetId,
        );
        if (comment) {
          targetLabel = "Comment";
          targetExcerpt = truncate(comment.body, 140);
          targetHref =
            comment.targetType === "post"
              ? `/post/${comment.targetId}`
              : `/reels`;
        }
      } else if (report.targetType === "reel") {
        const reel = data.reels.find((item) => item.id === report.targetId);
        if (reel) {
          targetLabel = "Reel";
          targetExcerpt = truncate(reel.caption, 140);
          targetHref = "/reels";
        }
      } else if (report.targetType === "thread") {
        const thread = data.threads.find((item) => item.id === report.targetId);
        if (thread) {
          const community = data.communities.find(
            (item) => item.id === thread.communityId,
          );
          targetLabel = "Thread";
          targetExcerpt = truncate(thread.title, 140);
          targetHref = community
            ? `/communities/${community.slug}/threads/${thread.id}`
            : undefined;
        }
      } else {
        const user = data.users.find((item) => item.id === report.targetId);
        if (user) {
          targetLabel = "Profile";
          targetExcerpt = `${user.name} (@${user.handle})`;
          targetHref = `/u/${user.handle}`;
        }
      }

      return {
        ...report,
        reporter: reporter
          ? toUserView(data, viewerId, reporter)
          : undefined,
        targetLabel,
        targetExcerpt,
        targetHref,
      };
    });
}

export async function getAdminReportsForTarget(
  viewerId: string,
  targetType: string,
  targetId: string,
) {
  const data = await snapshot();
  return data.reports.filter(
    (report) =>
      report.reporterId === viewerId &&
      report.targetType === targetType &&
      report.targetId === targetId,
  );
}

export async function getViewer(viewerId: string): Promise<UserView | null> {
  return getUserView(viewerId, viewerId);
}

export async function getAllUsers(viewerId: string): Promise<UserView[]> {
  const data = await snapshot();
  return data.users
    .filter((user) => user.id !== viewerId)
    .map((user) => toUserView(data, viewerId, user));
}

export async function getPopularThreads(
  viewerId: string,
  limit = 4,
): Promise<ThreadView[]> {
  const threads = await getThreads(undefined, viewerId);
  return threads.sort((a, b) => b.replyCount - a.replyCount).slice(0, limit);
}

export async function getStats(viewerId: string) {
  const data = await snapshot();
  const unread = await getUnreadCounts(viewerId);
  const conversations = await getConversations(viewerId);
  return {
    ...unread,
    requests: conversations.filter((conversation) => conversation.isRequest)
      .length,
    stories: (await getStoryGroups(viewerId)).filter(
      (group) => group.hasUnseen,
    ).length,
    communities: data.communities.filter((community) =>
      community.memberIds.includes(viewerId),
    ).length,
  };
}
