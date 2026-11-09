import "server-only";

import { mutateData } from "./store";
import type {
  BookmarkEntry,
  Community,
  DemoData,
  ID,
  Media,
  Message,
  NotificationType,
  Post,
  Report,
  Story,
  User,
  UserSettings,
} from "@/lib/types";
import { handleFromName, isAllowedMediaUrl } from "@/lib/utils";

function nowIso() {
  return new Date().toISOString();
}

function id(prefix: string) {
  return `${prefix}_${crypto.randomUUID().replaceAll("-", "").slice(0, 12)}`;
}

/**
 * Admin bootstrap for a real deployment.
 *
 * `ASTER_ADMIN_EMAILS` is a comma-separated allowlist of owner emails. The
 * first profile ever created on an empty deployment also becomes an admin so a
 * fresh install can never end up with nobody able to moderate. Configured
 * emails are promoted on every sign-in, which makes role recovery possible
 * without direct database access.
 */
function configuredAdminEmails() {
  return (process.env.ASTER_ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function isConfiguredAdminEmail(email: string) {
  return configuredAdminEmails().includes(email.trim().toLowerCase());
}

function requireUser(data: DemoData, userId: ID): User {
  const user = data.users.find((candidate) => candidate.id === userId);
  if (!user) throw new Error("Your session has expired. Please sign in again.");
  return user;
}

function requirePost(data: DemoData, postId: ID): Post {
  const post = data.posts.find((candidate) => candidate.id === postId);
  if (!post) throw new Error("That post is no longer available.");
  return post;
}

function toggleInList(list: ID[], value: ID) {
  const index = list.indexOf(value);
  if (index >= 0) {
    list.splice(index, 1);
    return false;
  }
  list.push(value);
  return true;
}

/**
 * Adds one unread notification, deduplicated by actor/type/target so repeated
 * likes or re-follows cannot pile up. Self-actions never notify.
 */
function notify(
  data: DemoData,
  input: {
    userId: ID;
    actorId?: ID;
    type: NotificationType;
    targetId?: ID;
    text: string;
    href: string;
  },
) {
  if (!input.userId || input.userId === input.actorId) return;
  const duplicate = data.notifications.some(
    (notification) =>
      notification.userId === input.userId &&
      notification.type === input.type &&
      notification.actorId === input.actorId &&
      notification.targetId === input.targetId &&
      !notification.read,
  );
  if (duplicate) return;
  data.notifications.push({
    id: id("notif"),
    userId: input.userId,
    type: input.type,
    actorId: input.actorId,
    targetId: input.targetId,
    text: input.text,
    createdAt: nowIso(),
    read: false,
    href: input.href,
  });
}

function clearUnreadNotification(
  data: DemoData,
  input: {
    userId: ID;
    actorId: ID;
    type: NotificationType;
    targetId: ID;
  },
) {
  data.notifications = data.notifications.filter(
    (notification) =>
      !(
        !notification.read &&
        notification.userId === input.userId &&
        notification.actorId === input.actorId &&
        notification.type === input.type &&
        notification.targetId === input.targetId
      ),
  );
}

export async function togglePostLike(viewerId: ID, postId: ID) {
  return mutateData((data) => {
    const post = requirePost(data, postId);
    const viewer = requireUser(data, viewerId);
    const liked = toggleInList(post.likedBy, viewerId);
    if (liked) {
      notify(data, {
        userId: post.authorId,
        actorId: viewerId,
        type: "like",
        targetId: post.id,
        text: `${viewer.name} liked your post.`,
        href: `/post/${post.id}`,
      });
    } else {
      clearUnreadNotification(data, {
        userId: post.authorId,
        actorId: viewerId,
        type: "like",
        targetId: post.id,
      });
    }
    return {
      liked,
      count: post.baseLikes + post.likedBy.length,
    };
  });
}

export async function togglePostRepost(viewerId: ID, postId: ID) {
  return mutateData((data) => {
    const post = requirePost(data, postId);
    const reposted = toggleInList(post.repostedBy, viewerId);
    return {
      reposted,
      count: post.baseReposts + post.repostedBy.length,
    };
  });
}

export async function togglePostBookmark(
  viewerId: ID,
  postId: ID,
  collectionId?: ID,
) {
  return mutateData((data) => {
    const post = requirePost(data, postId);
    const bookmarked = toggleInList(post.bookmarkedBy, viewerId);

    if (!bookmarked) {
      data.bookmarkEntries = data.bookmarkEntries.filter(
        (entry) => !(entry.userId === viewerId && entry.postId === postId),
      );
    } else {
      const existing = data.bookmarkEntries.find(
        (entry) => entry.userId === viewerId && entry.postId === postId,
      );
      if (existing) {
        existing.collectionId = collectionId;
      } else {
        data.bookmarkEntries.push({
          userId: viewerId,
          postId,
          collectionId,
          createdAt: nowIso(),
        });
      }
    }

    return {
      bookmarked,
      count: post.baseBookmarks + post.bookmarkedBy.length,
    };
  });
}

export async function moveBookmark(
  viewerId: ID,
  postId: ID,
  collectionId?: ID,
) {
  return mutateData((data) => {
    const entry = data.bookmarkEntries.find(
      (candidate) =>
        candidate.userId === viewerId && candidate.postId === postId,
    );
    if (entry) {
      entry.collectionId = collectionId;
      return { moved: true };
    }
    const post = requirePost(data, postId);
    if (!post.bookmarkedBy.includes(viewerId)) {
      post.bookmarkedBy.push(viewerId);
    }
    data.bookmarkEntries.push({
      userId: viewerId,
      postId,
      collectionId,
      createdAt: nowIso(),
    } satisfies BookmarkEntry);
    return { moved: true };
  });
}

export async function votePoll(viewerId: ID, postId: ID, optionId: ID) {
  return mutateData((data) => {
    const post = requirePost(data, postId);
    if (!post.poll?.options.some((option) => option.id === optionId)) {
      throw new Error("That poll option no longer exists.");
    }
    data.pollVotes = data.pollVotes.filter(
      (vote) => !(vote.userId === viewerId && vote.postId === postId),
    );
    data.pollVotes.push({ userId: viewerId, postId, optionId });
    return { optionId };
  });
}

export async function addComment(
  viewerId: ID,
  input: {
    targetType: "post" | "reel";
    targetId: ID;
    body: string;
    parentId?: ID;
  },
) {
  return mutateData((data) => {
    const viewer = requireUser(data, viewerId);
    const target =
      input.targetType === "post"
        ? data.posts.find((post) => post.id === input.targetId)
        : data.reels.find((reel) => reel.id === input.targetId);
    if (!target) throw new Error("That conversation is no longer available.");

    let parent: (typeof data.comments)[number] | undefined;
    if (input.parentId) {
      parent = data.comments.find((comment) => comment.id === input.parentId);
      if (!parent) throw new Error("That reply is no longer available.");
    }

    const comment = {
      id: id("cmt"),
      targetType: input.targetType,
      targetId: input.targetId,
      authorId: viewerId,
      body: input.body.trim(),
      createdAt: nowIso(),
      baseLikes: 0,
      likedBy: [] as ID[],
      parentId: input.parentId,
    };
    data.comments.push(comment);

    const href =
      input.targetType === "post"
        ? `/post/${input.targetId}#comments`
        : `/reels?reel=${input.targetId}`;
    notify(data, {
      userId: target.authorId,
      actorId: viewerId,
      type: "comment",
      targetId: input.targetId,
      text: `${viewer.name} commented on your ${input.targetType}.`,
      href,
    });
    if (parent && parent.authorId !== target.authorId) {
      notify(data, {
        userId: parent.authorId,
        actorId: viewerId,
        type: "comment",
        targetId: parent.id,
        text: `${viewer.name} replied to your comment.`,
        href,
      });
    }

    return comment;
  });
}

export async function toggleCommentLike(viewerId: ID, commentId: ID) {
  return mutateData((data) => {
    const comment = data.comments.find(
      (candidate) => candidate.id === commentId,
    );
    if (!comment) throw new Error("That comment is no longer available.");
    const liked = toggleInList(comment.likedBy, viewerId);
    return {
      liked,
      count: comment.baseLikes + comment.likedBy.length,
    };
  });
}

export async function toggleReelLike(viewerId: ID, reelId: ID) {
  return mutateData((data) => {
    const reel = data.reels.find((candidate) => candidate.id === reelId);
    if (!reel) throw new Error("That reel is no longer available.");
    const viewer = requireUser(data, viewerId);
    const liked = toggleInList(reel.likedBy, viewerId);
    if (liked) {
      notify(data, {
        userId: reel.authorId,
        actorId: viewerId,
        type: "like",
        targetId: reel.id,
        text: `${viewer.name} liked your reel.`,
        href: `/reels?reel=${reel.id}`,
      });
    } else {
      clearUnreadNotification(data, {
        userId: reel.authorId,
        actorId: viewerId,
        type: "like",
        targetId: reel.id,
      });
    }
    return { liked, count: reel.baseLikes + reel.likedBy.length };
  });
}

export async function toggleReelSave(viewerId: ID, reelId: ID) {
  return mutateData((data) => {
    const reel = data.reels.find((candidate) => candidate.id === reelId);
    if (!reel) throw new Error("That reel is no longer available.");
    const saved = toggleInList(reel.savedBy, viewerId);
    return { saved, count: reel.baseSaves + reel.savedBy.length };
  });
}

export async function viewStory(viewerId: ID, storyId: ID) {
  return mutateData((data) => {
    const story = data.stories.find((candidate) => candidate.id === storyId);
    if (!story) return { viewed: false };
    if (!story.viewedBy.includes(viewerId)) story.viewedBy.push(viewerId);
    return { viewed: true };
  });
}

export async function reactToStory(
  viewerId: ID,
  storyId: ID,
  emoji: string,
) {
  return mutateData((data) => {
    const story = data.stories.find((candidate) => candidate.id === storyId);
    if (!story) throw new Error("That story has expired.");
    const existing = story.reactedBy.find(
      (reaction) => reaction.userId === viewerId,
    );
    if (existing) {
      existing.emoji = emoji;
    } else {
      story.reactedBy.push({ userId: viewerId, emoji });
    }
    if (!story.viewedBy.includes(viewerId)) story.viewedBy.push(viewerId);
    return { reacted: true };
  });
}

export async function followUser(
  viewerId: ID,
  targetId: ID,
  orbit = false,
) {
  return mutateData((data) => {
    const target = requireUser(data, targetId);
    const viewer = requireUser(data, viewerId);
    if (viewerId === targetId) throw new Error("You cannot follow yourself.");
    const existing = data.follows.find(
      (follow) =>
        follow.followerId === viewerId && follow.followingId === targetId,
    );
    if (existing) {
      existing.orbit = orbit;
    } else {
      data.follows.push({
        followerId: viewerId,
        followingId: targetId,
        orbit,
        createdAt: nowIso(),
      });
      notify(data, {
        userId: targetId,
        actorId: viewerId,
        type: "follow",
        targetId,
        text: `${viewer.name} started following you.`,
        href: `/u/${viewer.handle}`,
      });
    }
    return {
      following: true,
      orbit,
      followerCount:
        target.baseFollowers +
        data.follows.filter((follow) => follow.followingId === targetId).length,
    };
  });
}

export async function unfollowUser(viewerId: ID, targetId: ID) {
  return mutateData((data) => {
    data.follows = data.follows.filter(
      (follow) =>
        !(follow.followerId === viewerId && follow.followingId === targetId),
    );
    clearUnreadNotification(data, {
      userId: targetId,
      actorId: viewerId,
      type: "follow",
      targetId,
    });
    const target = requireUser(data, targetId);
    return {
      following: false,
      orbit: false,
      followerCount:
        target.baseFollowers +
        data.follows.filter((follow) => follow.followingId === targetId).length,
    };
  });
}

export async function setOrbit(viewerId: ID, targetId: ID, orbit: boolean) {
  return mutateData((data) => {
    const follow = data.follows.find(
      (candidate) =>
        candidate.followerId === viewerId && candidate.followingId === targetId,
    );
    if (!follow) throw new Error("Follow this person before adding them to your orbit.");
    follow.orbit = orbit;
    return { orbit };
  });
}

export async function joinCommunity(viewerId: ID, communityId: ID) {
  return mutateData((data) => {
    const community = data.communities.find(
      (candidate) => candidate.id === communityId,
    );
    if (!community) throw new Error("That community is no longer available.");
    if (!community.memberIds.includes(viewerId)) {
      community.memberIds.push(viewerId);
      const viewer = requireUser(data, viewerId);
      for (const moderatorId of community.moderatorIds) {
        notify(data, {
          userId: moderatorId,
          actorId: viewerId,
          type: "community",
          targetId: community.id,
          text: `${viewer.name} joined ${community.name}.`,
          href: `/communities/${community.slug}`,
        });
      }
    }
    return {
      joined: true,
      memberCount: community.baseMembers + community.memberIds.length,
    };
  });
}

export async function leaveCommunity(viewerId: ID, communityId: ID) {
  return mutateData((data) => {
    const community = data.communities.find(
      (candidate) => candidate.id === communityId,
    );
    if (!community) throw new Error("That community is no longer available.");
    community.memberIds = community.memberIds.filter(
      (memberId) => memberId !== viewerId,
    );
    return {
      joined: false,
      memberCount: community.baseMembers + community.memberIds.length,
    };
  });
}

export async function createPost(
  viewerId: ID,
  input: {
    body: string;
    media: Media[];
    visibility: Post["visibility"];
    communityId?: ID;
    tags: string[];
    pollQuestion?: string;
    pollOptions?: string[];
  },
) {
  return mutateData((data) => {
    requireUser(data, viewerId);
    const postId = id("post");
    const post: Post = {
      id: postId,
      authorId: viewerId,
      body: input.body.trim(),
      createdAt: nowIso(),
      media: input.media,
      visibility: input.visibility,
      communityId: input.communityId,
      tags: input.tags,
      baseLikes: 0,
      baseComments: 0,
      baseReposts: 0,
      baseBookmarks: 0,
      likedBy: [],
      repostedBy: [],
      bookmarkedBy: [],
      poll:
        input.pollQuestion && input.pollOptions?.length
          ? {
              question: input.pollQuestion,
              options: input.pollOptions.map((label) => ({
                id: id("poll"),
                label,
                votes: 0,
              })),
            }
          : undefined,
    };
    data.posts.unshift(post);
    return { postId };
  });
}

export async function deletePost(viewerId: ID, postId: ID) {
  return mutateData((data) => {
    const post = requirePost(data, postId);
    if (post.authorId !== viewerId) {
      throw new Error("You can only delete your own posts.");
    }
    data.posts = data.posts.filter((candidate) => candidate.id !== postId);
    data.comments = data.comments.filter(
      (comment) => !(comment.targetType === "post" && comment.targetId === postId),
    );
    data.bookmarkEntries = data.bookmarkEntries.filter(
      (entry) => entry.postId !== postId,
    );
    data.pollVotes = data.pollVotes.filter((vote) => vote.postId !== postId);
    return { deleted: true };
  });
}

export async function createStory(
  viewerId: ID,
  input: { media: Media; caption: string },
) {
  return mutateData((data) => {
    requireUser(data, viewerId);
    const story: Story = {
      id: id("story"),
      authorId: viewerId,
      media: input.media,
      caption: input.caption.trim() || undefined,
      createdAt: nowIso(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      baseViews: 0,
      baseReactions: 0,
      viewedBy: [],
      reactedBy: [],
    };
    data.stories.unshift(story);
    return { storyId: story.id };
  });
}

export async function createReel(
  viewerId: ID,
  input: { videoUrl: string; poster: string; caption: string; audioLabel: string },
) {
  return mutateData((data) => {
    requireUser(data, viewerId);
    const reel = {
      id: id("reel"),
      authorId: viewerId,
      videoUrl: input.videoUrl,
      poster: input.poster,
      caption: input.caption.trim(),
      audioLabel: input.audioLabel.trim() || "Original audio",
      createdAt: nowIso(),
      baseLikes: 0,
      baseComments: 0,
      baseShares: 0,
      baseSaves: 0,
      likedBy: [],
      savedBy: [],
      tags: ["new"],
    };
    data.reels.unshift(reel);
    return { reelId: reel.id };
  });
}

export async function createCommunity(
  viewerId: ID,
  input: { name: string; tagline: string; description: string; category: string },
) {
  return mutateData((data) => {
    requireUser(data, viewerId);
    const base = handleFromName(input.name) || "community";
    let slug = base;
    let suffix = 2;
    while (data.communities.some((community) => community.slug === slug)) {
      slug = `${base}-${suffix}`;
      suffix += 1;
    }
    const community: Community = {
      id: id("com"),
      slug,
      name: input.name.trim(),
      tagline: input.tagline.trim(),
      description: input.description.trim(),
      icon: input.name.trim().charAt(0).toUpperCase(),
      cover: "/demo/communities/slow-web.jpg",
      category: input.category,
      baseMembers: 1,
      basePosts: 0,
      visibility: "public",
      rules: [
        "Be generous with context.",
        "Critique the work, not the person.",
        "Credit your sources.",
      ],
      forums: [
        {
          id: id("forum"),
          slug: "general",
          name: "General",
          description: "Start here.",
        },
        {
          id: id("forum"),
          slug: "work-in-progress",
          name: "Work in progress",
          description: "The messy middle, shared early.",
        },
      ],
      createdAt: nowIso(),
      moderatorIds: [viewerId],
      memberIds: [viewerId],
      accent: "#3F6249",
    };
    data.communities.push(community);
    return { slug };
  });
}

export async function createThread(
  viewerId: ID,
  input: {
    communityId: ID;
    forumId: ID;
    title: string;
    body: string;
  },
) {
  return mutateData((data) => {
    const community = data.communities.find(
      (candidate) => candidate.id === input.communityId,
    );
    if (!community) throw new Error("That community is no longer available.");
    if (!community.memberIds.includes(viewerId)) {
      throw new Error("Join the community before starting a thread.");
    }
    if (!community.forums.some((forum) => forum.id === input.forumId)) {
      throw new Error("Choose a valid forum.");
    }
    const threadId = id("thread");
    data.threads.unshift({
      id: threadId,
      communityId: input.communityId,
      forumId: input.forumId,
      authorId: viewerId,
      title: input.title.trim(),
      body: input.body.trim(),
      createdAt: nowIso(),
      baseReplies: 0,
      views: 0,
      pinned: false,
      solved: false,
      lastActivityAt: nowIso(),
    });
    return { threadId, slug: community.slug };
  });
}

export async function addThreadReply(
  viewerId: ID,
  threadId: ID,
  body: string,
) {
  return mutateData((data) => {
    const thread = data.threads.find((candidate) => candidate.id === threadId);
    if (!thread) throw new Error("That thread is no longer available.");
    const community = data.communities.find(
      (candidate) => candidate.id === thread.communityId,
    );
    if (!community?.memberIds.includes(viewerId)) {
      throw new Error("Join the community to join the conversation.");
    }
    const viewer = requireUser(data, viewerId);
    const reply = {
      id: id("tr"),
      threadId,
      authorId: viewerId,
      body: body.trim(),
      createdAt: nowIso(),
      baseLikes: 0,
      likedBy: [] as ID[],
    };
    data.threadReplies.push(reply);
    thread.lastActivityAt = nowIso();
    notify(data, {
      userId: thread.authorId,
      actorId: viewerId,
      type: "comment",
      targetId: thread.id,
      text: `${viewer.name} replied to your thread.`,
      href: `/communities/${community.slug}/threads/${thread.id}`,
    });
    return reply;
  });
}

export async function toggleThreadReplyLike(viewerId: ID, replyId: ID) {
  return mutateData((data) => {
    const reply = data.threadReplies.find(
      (candidate) => candidate.id === replyId,
    );
    if (!reply) throw new Error("That reply is no longer available.");
    const viewer = requireUser(data, viewerId);
    const thread = data.threads.find(
      (candidate) => candidate.id === reply.threadId,
    );
    const community = thread
      ? data.communities.find((candidate) => candidate.id === thread.communityId)
      : undefined;
    const liked = toggleInList(reply.likedBy, viewerId);
    if (liked) {
      notify(data, {
        userId: reply.authorId,
        actorId: viewerId,
        type: "like",
        targetId: reply.id,
        text: `${viewer.name} liked your reply.`,
        href:
          thread && community
            ? `/communities/${community.slug}/threads/${thread.id}`
            : "/communities",
      });
    } else {
      clearUnreadNotification(data, {
        userId: reply.authorId,
        actorId: viewerId,
        type: "like",
        targetId: reply.id,
      });
    }
    return { liked, count: reply.baseLikes + reply.likedBy.length };
  });
}

export async function getOrCreateDirectConversation(
  viewerId: ID,
  otherUserId: ID,
) {
  return mutateData((data) => {
    requireUser(data, otherUserId);
    const other = requireUser(data, otherUserId);
    if (viewerId === otherUserId) throw new Error("You cannot message yourself.");
    const existing = data.conversations.find(
      (conversation) =>
        conversation.kind === "direct" &&
        conversation.memberIds.length === 2 &&
        conversation.memberIds.includes(viewerId) &&
        conversation.memberIds.includes(otherUserId),
    );
    if (existing) {
      if (existing.requestFor === viewerId) {
        existing.requestFor = undefined;
        const viewer = requireUser(data, viewerId);
        for (const memberId of existing.memberIds) {
          if (memberId === viewerId) continue;
          notify(data, {
            userId: memberId,
            actorId: viewerId,
            type: "request",
            targetId: existing.id,
            text: `${viewer.name} accepted your message request.`,
            href: `/messages/${existing.id}`,
          });
        }
        for (const notification of data.notifications) {
          if (
            notification.userId === viewerId &&
            notification.type === "request" &&
            notification.targetId === existing.id
          ) {
            notification.read = true;
          }
        }
      }
      return { conversationId: existing.id };
    }
    const otherFollowsViewer = data.follows.some(
      (follow) =>
        follow.followerId === otherUserId && follow.followingId === viewerId,
    );
    const conversationId = id("conv");
    data.conversations.unshift({
      id: conversationId,
      kind: "direct",
      memberIds: [viewerId, otherUserId],
      reads: { [viewerId]: nowIso() },
      mutedBy: [],
      requestFor:
        other.settings.messageRequests && !otherFollowsViewer
          ? otherUserId
          : undefined,
      createdAt: nowIso(),
    });
    return { conversationId };
  });
}

export async function sendMessage(
  viewerId: ID,
  input: { conversationId: ID; body: string; type?: Message["type"] },
) {
  return mutateData((data) => {
    const conversation = data.conversations.find(
      (candidate) =>
        candidate.id === input.conversationId &&
        candidate.memberIds.includes(viewerId),
    );
    if (!conversation) throw new Error("That conversation is no longer available.");
    if (conversation.requestFor === viewerId) {
      throw new Error("Accept this message request before replying.");
    }
    const viewer = requireUser(data, viewerId);
    const message: Message = {
      id: id("msg"),
      conversationId: conversation.id,
      senderId: viewerId,
      body: input.body.trim(),
      createdAt: nowIso(),
      type: input.type ?? "text",
    };
    data.messages.push(message);
    conversation.reads[viewerId] = message.createdAt;
    for (const memberId of conversation.memberIds) {
      if (memberId === viewerId) continue;
      const isRequest = conversation.requestFor === memberId;
      notify(data, {
        userId: memberId,
        actorId: viewerId,
        type: isRequest ? "request" : "message",
        targetId: conversation.id,
        text: isRequest
          ? `${viewer.name} sent you a message request.`
          : `${viewer.name} sent you a message.`,
        href: `/messages/${conversation.id}`,
      });
    }
    return { messageId: message.id, createdAt: message.createdAt };
  });
}

export async function markConversationRead(viewerId: ID, conversationId: ID) {
  return mutateData((data) => {
    const conversation = data.conversations.find(
      (candidate) =>
        candidate.id === conversationId &&
        candidate.memberIds.includes(viewerId),
    );
    if (!conversation) return { read: false };
    conversation.reads[viewerId] = nowIso();
    for (const notification of data.notifications) {
      if (
        notification.userId === viewerId &&
        notification.targetId === conversation.id &&
        (notification.type === "message" || notification.type === "request")
      ) {
        notification.read = true;
      }
    }
    return { read: true };
  });
}

export async function setConversationMuted(
  viewerId: ID,
  conversationId: ID,
  muted: boolean,
) {
  return mutateData((data) => {
    const conversation = data.conversations.find(
      (candidate) =>
        candidate.id === conversationId &&
        candidate.memberIds.includes(viewerId),
    );
    if (!conversation) throw new Error("That conversation is no longer available.");
    if (muted && !conversation.mutedBy.includes(viewerId)) {
      conversation.mutedBy.push(viewerId);
    }
    if (!muted) {
      conversation.mutedBy = conversation.mutedBy.filter(
        (memberId) => memberId !== viewerId,
      );
    }
    return { muted };
  });
}

export async function acceptMessageRequest(
  viewerId: ID,
  conversationId: ID,
) {
  return mutateData((data) => {
    const conversation = data.conversations.find(
      (candidate) =>
        candidate.id === conversationId &&
        candidate.requestFor === viewerId,
    );
    if (!conversation) throw new Error("That request is no longer available.");
    conversation.requestFor = undefined;
    conversation.reads[viewerId] = nowIso();
    const viewer = requireUser(data, viewerId);
    for (const memberId of conversation.memberIds) {
      if (memberId === viewerId) continue;
      notify(data, {
        userId: memberId,
        actorId: viewerId,
        type: "request",
        targetId: conversation.id,
        text: `${viewer.name} accepted your message request.`,
        href: `/messages/${conversation.id}`,
      });
    }
    for (const notification of data.notifications) {
      if (
        notification.userId === viewerId &&
        notification.type === "request" &&
        notification.targetId === conversation.id
      ) {
        notification.read = true;
      }
    }
    return { accepted: true };
  });
}

export async function declineMessageRequest(
  viewerId: ID,
  conversationId: ID,
) {
  return mutateData((data) => {
    const conversation = data.conversations.find(
      (candidate) =>
        candidate.id === conversationId &&
        candidate.requestFor === viewerId,
    );
    if (!conversation) throw new Error("That request is no longer available.");
    data.conversations = data.conversations.filter(
      (candidate) => candidate.id !== conversationId,
    );
    data.messages = data.messages.filter(
      (message) => message.conversationId !== conversationId,
    );
    return { declined: true };
  });
}

export async function markNotificationRead(
  viewerId: ID,
  notificationId?: ID,
) {
  return mutateData((data) => {
    for (const notification of data.notifications) {
      if (
        notification.userId === viewerId &&
        (!notificationId || notification.id === notificationId)
      ) {
        notification.read = true;
      }
    }
    return { read: true };
  });
}

export async function updateUserSettings(
  viewerId: ID,
  patch: Partial<UserSettings>,
) {
  return mutateData((data) => {
    const user = requireUser(data, viewerId);
    user.settings = { ...user.settings, ...patch };
    return user.settings;
  });
}

export async function updateProfile(
  viewerId: ID,
  patch: {
    name?: string;
    handle?: string;
    bio?: string;
    location?: string;
    website?: string;
    pronouns?: string;
    interests?: string[];
  },
) {
  return mutateData((data) => {
    const user = requireUser(data, viewerId);
    if (patch.handle) {
      const handle = handleFromName(patch.handle);
      if (handle.length < 2) throw new Error("Choose a handle with at least two letters.");
      const taken = data.users.some(
        (candidate) =>
          candidate.id !== viewerId &&
          candidate.handle.toLowerCase() === handle.toLowerCase(),
      );
      if (taken) throw new Error("That handle is already taken.");
      user.handle = handle;
    }
    if (patch.name !== undefined) {
      if (!patch.name.trim()) throw new Error("Your name cannot be empty.");
      user.name = patch.name.trim().slice(0, 60);
    }
    if (patch.bio !== undefined) user.bio = patch.bio.trim().slice(0, 240);
    if (patch.location !== undefined) user.location = patch.location.trim().slice(0, 80);
    if (patch.website !== undefined) user.website = patch.website.trim().slice(0, 120);
    if (patch.pronouns !== undefined) user.pronouns = patch.pronouns.trim().slice(0, 24);
    if (patch.interests !== undefined) {
      user.interests = patch.interests.slice(0, 10);
    }
    return { handle: user.handle };
  });
}

export async function updateProfileImages(
  viewerId: ID,
  patch: { avatar?: string; cover?: string },
) {
  return mutateData((data) => {
    const user = requireUser(data, viewerId);
    if (patch.avatar) {
      if (!isAllowedMediaUrl(patch.avatar)) {
        throw new Error("That portrait could not be saved.");
      }
      user.avatar = patch.avatar;
    }
    if (patch.cover) {
      if (!isAllowedMediaUrl(patch.cover)) {
        throw new Error("That cover image could not be saved.");
      }
      user.cover = patch.cover;
    }
    return { avatar: user.avatar, cover: user.cover };
  });
}

export async function setNowStatus(
  viewerId: ID,
  input: { text: string; emoji: string; hours: number } | null,
) {
  return mutateData((data) => {
    const user = requireUser(data, viewerId);
    if (!input || !input.text.trim()) {
      user.now = undefined;
      return { now: undefined };
    }
    user.now = {
      text: input.text.trim().slice(0, 80),
      emoji: input.emoji.slice(0, 8) || "✳",
      expiresAt: new Date(
        Date.now() + Math.max(1, input.hours) * 60 * 60 * 1000,
      ).toISOString(),
    };
    return { now: user.now };
  });
}

export async function createCollection(
  viewerId: ID,
  input: { name: string; description: string },
) {
  return mutateData((data) => {
    const collection = {
      id: id("col"),
      userId: viewerId,
      name: input.name.trim().slice(0, 40),
      description: input.description.trim().slice(0, 120),
      cover: "/demo/posts/spread.jpg",
    };
    data.collections.push(collection);
    return { collectionId: collection.id };
  });
}

export async function reportContent(
  viewerId: ID,
  input: {
    targetType: Report["targetType"];
    targetId: ID;
    reason: string;
    detail: string;
  },
) {
  return mutateData((data) => {
    const duplicate = data.reports.some(
      (report) =>
        report.reporterId === viewerId &&
        report.targetType === input.targetType &&
        report.targetId === input.targetId &&
        report.status === "open",
    );
    if (duplicate) {
      return { reported: true, alreadyOpen: true };
    }
    data.reports.push({
      id: id("report"),
      reporterId: viewerId,
      targetType: input.targetType,
      targetId: input.targetId,
      reason: input.reason,
      detail: input.detail.trim().slice(0, 500),
      createdAt: nowIso(),
      status: "open",
    });
    return { reported: true, alreadyOpen: false };
  });
}

export async function resolveReport(
  viewerId: ID,
  reportId: ID,
  status: "resolved" | "dismissed",
) {
  return mutateData((data) => {
    const user = requireUser(data, viewerId);
    if (user.role !== "admin" && user.role !== "moderator") {
      throw new Error("Only moderators can action reports.");
    }
    const report = data.reports.find((candidate) => candidate.id === reportId);
    if (!report) throw new Error("That report no longer exists.");
    report.status = status;
    report.resolvedBy = viewerId;
    report.resolvedAt = nowIso();
    return { status };
  });
}

export async function completeOnboarding(
  viewerId: ID,
  input: {
    name: string;
    handle: string;
    bio: string;
    location: string;
    interests: string[];
    followIds: ID[];
    orbitIds: ID[];
  },
) {
  return mutateData((data) => {
    const user = requireUser(data, viewerId);
    const handle = handleFromName(input.handle || input.name) || user.handle;
    const taken = data.users.some(
      (candidate) =>
        candidate.id !== viewerId &&
        candidate.handle.toLowerCase() === handle.toLowerCase(),
    );
    if (taken) throw new Error("That handle is already taken. Try another.");
    user.name = input.name.trim().slice(0, 60) || user.name;
    user.handle = handle;
    user.bio = input.bio.trim().slice(0, 240);
    user.location = input.location.trim().slice(0, 80);
    user.interests = input.interests.slice(0, 10);
    user.onboardedAt = nowIso();

    for (const followId of input.followIds) {
      if (followId === viewerId) continue;
      if (!data.users.some((candidate) => candidate.id === followId)) continue;
      if (
        !data.follows.some(
          (follow) =>
            follow.followerId === viewerId && follow.followingId === followId,
        )
      ) {
        data.follows.push({
          followerId: viewerId,
          followingId: followId,
          orbit: input.orbitIds.includes(followId),
          createdAt: nowIso(),
        });
      }
    }
    return { handle: user.handle };
  });
}

export async function createUserAccount(input: {
  name: string;
  email: string;
  handle?: string;
}) {
  return mutateData((data) => {
    const email = input.email.trim().toLowerCase();
    if (data.users.some((user) => user.email.toLowerCase() === email)) {
      throw new Error("An account with that email already exists. Sign in instead.");
    }
    let handle = handleFromName(input.handle || input.name) || "friend";
    let suffix = 2;
    while (data.users.some((user) => user.handle === handle)) {
      handle = `${handleFromName(input.handle || input.name)}${suffix}`;
      suffix += 1;
    }
    const isFirstAccount = data.users.length === 0;
    const user: User = {
      id: id("usr"),
      name: input.name.trim().slice(0, 60),
      handle,
      email,
      avatar: "",
      cover: "/demo/posts/spread.jpg",
      bio: "",
      location: "",
      verified: false,
      interests: [],
      baseFollowers: 0,
      baseFollowing: 0,
      joinedAt: nowIso(),
      accent: "#C84527",
      role:
        isFirstAccount || isConfiguredAdminEmail(email) ? "admin" : "member",
      settings: {
        theme: "system",
        reduceMotion: false,
        emailNotifications: true,
        pushNotifications: true,
        readReceipts: true,
        onlineStatus: true,
        privateProfile: false,
        messageRequests: true,
        showActivity: true,
      },
    };
    data.users.push(user);
    return { userId: user.id, handle: user.handle };
  });
}

/**
 * Promotes a profile when its email appears in `ASTER_ADMIN_EMAILS`. Called
 * during sign-in so an owner can recover access even if the role was changed
 * by mistake. Only this server-side allowlist can grant admin.
 */
export async function promoteConfiguredAdmin(viewerId: ID) {
  return mutateData((data) => {
    const user = requireUser(data, viewerId);
    if (user.role === "admin" || !isConfiguredAdminEmail(user.email)) {
      return { promoted: false };
    }
    user.role = "admin";
    return { promoted: true };
  });
}

export async function findUserForSignIn(identifier: string): Promise<User | null> {
  return mutateData((data) => {
    const needle = identifier.trim().toLowerCase().replace(/^@/, "");
    const user =
      data.users.find(
        (candidate) =>
          candidate.email.toLowerCase() === needle ||
          candidate.handle.toLowerCase() === needle,
      ) ?? null;
    return user ? structuredClone(user) : null;
  });
}
