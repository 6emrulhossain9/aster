"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/session";
import {
  acceptMessageRequest,
  addComment,
  addThreadReply,
  completeOnboarding,
  createCollection,
  createCommunity,
  createPost,
  createReel,
  createStory,
  createThread,
  declineMessageRequest,
  deletePost,
  followUser,
  getOrCreateDirectConversation,
  joinCommunity,
  leaveCommunity,
  markConversationRead,
  markNotificationRead,
  moveBookmark,
  reactToStory,
  reportContent,
  resolveReport,
  sendMessage,
  setConversationMuted,
  setNowStatus,
  setOrbit,
  toggleCommentLike,
  togglePostBookmark,
  togglePostLike,
  togglePostRepost,
  toggleReelLike,
  toggleReelSave,
  toggleThreadReplyLike,
  unfollowUser,
  updateProfile,
  updateProfileImages,
  updateUserSettings,
  viewStory,
  votePoll,
} from "@/lib/demo/mutations";
import {
  commentSchema,
  communitySchema,
  messageSchema,
  nowSchema,
  postSchema,
  profileSchema,
  replySchema,
  reportSchema,
  threadSchema,
} from "@/lib/validate";
import type { Media, UserSettings } from "@/lib/types";

type Failure = { ok: false; error: string };

function fail(error: unknown): Failure {
  return {
    ok: false,
    error: error instanceof Error ? error.message : "Something went wrong. Try again.",
  };
}

function refresh(paths: string[] = []) {
  for (const path of new Set(["/home", "/explore", ...paths])) {
    revalidatePath(path);
  }
}

type Bucket = { count: number; resetAt: number };
const rateGlobal = globalThis as typeof globalThis & {
  __asterRateLimits?: Map<string, Bucket>;
};
const rateLimits =
  rateGlobal.__asterRateLimits ??
  (rateGlobal.__asterRateLimits = new Map<string, Bucket>());

function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const bucket = rateLimits.get(key);
  if (!bucket || bucket.resetAt < now) {
    rateLimits.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }
  if (bucket.count >= limit) {
    throw new Error("You're moving a little fast. Take a breath and try again shortly.");
  }
  bucket.count += 1;
}

export async function toggleLikeAction(postId: string) {
  try {
    const viewer = await requireUser();
    const result = await togglePostLike(viewer.id, postId);
    refresh([`/post/${postId}`]);
    return { ok: true as const, ...result };
  } catch (error) {
    return fail(error);
  }
}

export async function toggleRepostAction(postId: string) {
  try {
    const viewer = await requireUser();
    const result = await togglePostRepost(viewer.id, postId);
    refresh([`/post/${postId}`]);
    return { ok: true as const, ...result };
  } catch (error) {
    return fail(error);
  }
}

export async function toggleBookmarkAction(
  postId: string,
  collectionId?: string,
) {
  try {
    const viewer = await requireUser();
    const result = await togglePostBookmark(viewer.id, postId, collectionId);
    refresh(["/bookmarks", `/post/${postId}`]);
    return { ok: true as const, ...result };
  } catch (error) {
    return fail(error);
  }
}

export async function moveBookmarkAction(postId: string, collectionId?: string) {
  try {
    const viewer = await requireUser();
    await moveBookmark(viewer.id, postId, collectionId);
    revalidatePath("/bookmarks");
    return { ok: true as const };
  } catch (error) {
    return fail(error);
  }
}

export async function votePollAction(postId: string, optionId: string) {
  try {
    const viewer = await requireUser();
    const result = await votePoll(viewer.id, postId, optionId);
    refresh([`/post/${postId}`]);
    return { ok: true as const, ...result };
  } catch (error) {
    return fail(error);
  }
}

export async function addCommentAction(input: {
  targetType: "post" | "reel";
  targetId: string;
  body: string;
  parentId?: string;
}) {
  try {
    const viewer = await requireUser();
    rateLimit(`comment:${viewer.id}`, 12, 60_000);
    const parsed = commentSchema.safeParse(input);
    if (!parsed.success) {
      return fail(parsed.error.issues[0]?.message ?? "Check your comment.");
    }
    const comment = await addComment(viewer.id, {
      targetType: input.targetType,
      targetId: input.targetId,
      body: parsed.data.body,
      parentId: parsed.data.parentId,
    });
    refresh([
      input.targetType === "post"
        ? `/post/${input.targetId}`
        : "/reels",
    ]);
    return { ok: true as const, commentId: comment.id };
  } catch (error) {
    return fail(error);
  }
}

export async function toggleCommentLikeAction(commentId: string) {
  try {
    const viewer = await requireUser();
    const result = await toggleCommentLike(viewer.id, commentId);
    return { ok: true as const, ...result };
  } catch (error) {
    return fail(error);
  }
}

export async function toggleReelLikeAction(reelId: string) {
  try {
    const viewer = await requireUser();
    const result = await toggleReelLike(viewer.id, reelId);
    refresh(["/reels"]);
    return { ok: true as const, ...result };
  } catch (error) {
    return fail(error);
  }
}

export async function toggleReelSaveAction(reelId: string) {
  try {
    const viewer = await requireUser();
    const result = await toggleReelSave(viewer.id, reelId);
    refresh(["/reels"]);
    return { ok: true as const, ...result };
  } catch (error) {
    return fail(error);
  }
}

export async function viewStoryAction(storyId: string) {
  try {
    const viewer = await requireUser();
    return { ok: true as const, ...(await viewStory(viewer.id, storyId)) };
  } catch {
    return { ok: false as const, error: "Could not save that view." };
  }
}

export async function reactStoryAction(storyId: string, emoji: string) {
  try {
    const viewer = await requireUser();
    const result = await reactToStory(viewer.id, storyId, emoji);
    return { ok: true as const, ...result };
  } catch (error) {
    return fail(error);
  }
}

export async function followAction(userId: string, orbit = false) {
  try {
    const viewer = await requireUser();
    const result = await followUser(viewer.id, userId, orbit);
    refresh(["/u", "/explore"]);
    return { ok: true as const, ...result };
  } catch (error) {
    return fail(error);
  }
}

export async function unfollowAction(userId: string) {
  try {
    const viewer = await requireUser();
    const result = await unfollowUser(viewer.id, userId);
    refresh(["/u", "/explore"]);
    return { ok: true as const, ...result };
  } catch (error) {
    return fail(error);
  }
}

export async function setOrbitAction(userId: string, orbit: boolean) {
  try {
    const viewer = await requireUser();
    const result = await setOrbit(viewer.id, userId, orbit);
    refresh();
    return { ok: true as const, ...result };
  } catch (error) {
    return fail(error);
  }
}

export async function joinCommunityAction(communityId: string) {
  try {
    const viewer = await requireUser();
    const result = await joinCommunity(viewer.id, communityId);
    refresh(["/communities", "/communities/slow-web"]);
    return { ok: true as const, ...result };
  } catch (error) {
    return fail(error);
  }
}

export async function leaveCommunityAction(communityId: string) {
  try {
    const viewer = await requireUser();
    const result = await leaveCommunity(viewer.id, communityId);
    refresh(["/communities"]);
    return { ok: true as const, ...result };
  } catch (error) {
    return fail(error);
  }
}

export async function createPostAction(input: {
  body: string;
  media: Media[];
  visibility: "public" | "followers" | "close" | "community";
  communityId?: string;
  tags: string[];
  pollQuestion?: string;
  pollOptions?: string[];
}) {
  try {
    const viewer = await requireUser();
    rateLimit(`post:${viewer.id}`, 8, 60_000);
    const parsed = postSchema.safeParse(input);
    if (!parsed.success) {
      return fail(parsed.error.issues[0]?.message ?? "Check your post.");
    }
    const result = await createPost(viewer.id, parsed.data);
    refresh([
      `/post/${result.postId}`,
      `/u/${viewer.handle}`,
      "/bookmarks",
    ]);
    return { ok: true as const, ...result };
  } catch (error) {
    return fail(error);
  }
}

export async function deletePostAction(postId: string) {
  try {
    const viewer = await requireUser();
    await deletePost(viewer.id, postId);
    refresh([`/u/${viewer.handle}`, "/bookmarks"]);
    return { ok: true as const };
  } catch (error) {
    return fail(error);
  }
}

export async function createStoryAction(input: {
  media: Media;
  caption: string;
}) {
  try {
    const viewer = await requireUser();
    rateLimit(`story:${viewer.id}`, 6, 60_000);
    if (!input.media?.url) return fail("Choose an image for your story.");
    const result = await createStory(viewer.id, {
      media: input.media,
      caption: input.caption.slice(0, 140),
    });
    refresh(["/home", `/u/${viewer.handle}`]);
    return { ok: true as const, ...result };
  } catch (error) {
    return fail(error);
  }
}

export async function createReelAction(input: {
  videoUrl: string;
  poster: string;
  caption: string;
  audioLabel: string;
}) {
  try {
    const viewer = await requireUser();
    rateLimit(`reel:${viewer.id}`, 4, 60_000);
    if (!input.videoUrl.startsWith("/")) {
      return fail("Upload a short video (MP4 or WebM).");
    }
    const result = await createReel(viewer.id, {
      videoUrl: input.videoUrl,
      poster: input.poster || "/demo/reels/r1.jpg",
      caption: input.caption.slice(0, 300),
      audioLabel: input.audioLabel.slice(0, 80),
    });
    refresh(["/reels", `/u/${viewer.handle}`]);
    return { ok: true as const, ...result };
  } catch (error) {
    return fail(error);
  }
}

export async function createCommunityAction(input: {
  name: string;
  tagline: string;
  description: string;
  category: string;
}) {
  try {
    const viewer = await requireUser();
    rateLimit(`community:${viewer.id}`, 2, 60 * 60_000);
    const parsed = communitySchema.safeParse(input);
    if (!parsed.success) {
      return fail(parsed.error.issues[0]?.message ?? "Check the community details.");
    }
    const result = await createCommunity(viewer.id, parsed.data);
    refresh(["/communities", `/communities/${result.slug}`]);
    return { ok: true as const, ...result };
  } catch (error) {
    return fail(error);
  }
}

export async function createThreadAction(input: {
  communityId: string;
  forumId: string;
  title: string;
  body: string;
}) {
  try {
    const viewer = await requireUser();
    rateLimit(`thread:${viewer.id}`, 5, 60_000);
    const parsed = threadSchema.safeParse(input);
    if (!parsed.success) {
      return fail(parsed.error.issues[0]?.message ?? "Check your thread.");
    }
    const result = await createThread(viewer.id, parsed.data);
    refresh([`/communities/${result.slug}`]);
    return { ok: true as const, ...result };
  } catch (error) {
    return fail(error);
  }
}

export async function addThreadReplyAction(threadId: string, body: string) {
  try {
    const viewer = await requireUser();
    rateLimit(`thread-reply:${viewer.id}`, 12, 60_000);
    const parsed = replySchema.safeParse({ body });
    if (!parsed.success) {
      return fail(parsed.error.issues[0]?.message ?? "Check your reply.");
    }
    const result = await addThreadReply(viewer.id, threadId, parsed.data.body);
    refresh();
    return { ok: true as const, replyId: result.id };
  } catch (error) {
    return fail(error);
  }
}

export async function toggleThreadReplyLikeAction(replyId: string) {
  try {
    const viewer = await requireUser();
    const result = await toggleThreadReplyLike(viewer.id, replyId);
    return { ok: true as const, ...result };
  } catch (error) {
    return fail(error);
  }
}

export async function startConversationAction(otherUserId: string) {
  try {
    const viewer = await requireUser();
    const result = await getOrCreateDirectConversation(viewer.id, otherUserId);
    refresh(["/messages"]);
    return { ok: true as const, ...result };
  } catch (error) {
    return fail(error);
  }
}

export async function sendMessageAction(input: {
  conversationId: string;
  body: string;
}) {
  try {
    const viewer = await requireUser();
    rateLimit(`message:${viewer.id}`, 30, 60_000);
    const parsed = messageSchema.safeParse(input);
    if (!parsed.success) {
      return fail(parsed.error.issues[0]?.message ?? "Check your message.");
    }
    const result = await sendMessage(viewer.id, {
      conversationId: input.conversationId,
      body: parsed.data.body,
    });
    revalidatePath(`/messages/${input.conversationId}`);
    return { ok: true as const, ...result };
  } catch (error) {
    return fail(error);
  }
}

export async function logCallAction(conversationId: string, seconds: number) {
  try {
    const viewer = await requireUser();
    const duration = Math.max(1, Math.round(seconds));
    const minutes = Math.floor(duration / 60);
    const remainder = String(duration % 60).padStart(2, "0");
    await sendMessage(viewer.id, {
      conversationId,
      body: `Call preview ended · ${minutes}:${remainder}`,
      type: "call",
    });
    revalidatePath(`/messages/${conversationId}`);
    return { ok: true as const };
  } catch (error) {
    return fail(error);
  }
}

export async function markConversationReadAction(conversationId: string) {
  try {
    const viewer = await requireUser();
    await markConversationRead(viewer.id, conversationId);
    revalidatePath("/messages");
    return { ok: true as const };
  } catch {
    return { ok: false as const, error: "Could not mark the conversation read." };
  }
}

export async function setConversationMutedAction(
  conversationId: string,
  muted: boolean,
) {
  try {
    const viewer = await requireUser();
    const result = await setConversationMuted(viewer.id, conversationId, muted);
    revalidatePath("/messages");
    return { ok: true as const, ...result };
  } catch (error) {
    return fail(error);
  }
}

export async function acceptMessageRequestAction(conversationId: string) {
  try {
    const viewer = await requireUser();
    await acceptMessageRequest(viewer.id, conversationId);
    revalidatePath("/messages");
    return { ok: true as const };
  } catch (error) {
    return fail(error);
  }
}

export async function declineMessageRequestAction(conversationId: string) {
  try {
    const viewer = await requireUser();
    await declineMessageRequest(viewer.id, conversationId);
    refresh(["/messages"]);
    return { ok: true as const };
  } catch (error) {
    return fail(error);
  }
}

export async function markNotificationReadAction(notificationId?: string) {
  try {
    const viewer = await requireUser();
    await markNotificationRead(viewer.id, notificationId);
    revalidatePath("/notifications");
    return { ok: true as const };
  } catch (error) {
    return fail(error);
  }
}

export async function updateSettingsAction(patch: Partial<UserSettings>) {
  try {
    const viewer = await requireUser();
    const allowedThemes = new Set(["light", "dark", "system"]);
    const clean: Partial<UserSettings> = {};
    if (patch.theme && allowedThemes.has(patch.theme)) clean.theme = patch.theme;
    for (const key of [
      "reduceMotion",
      "emailNotifications",
      "pushNotifications",
      "readReceipts",
      "onlineStatus",
      "privateProfile",
      "messageRequests",
      "showActivity",
    ] as const) {
      if (typeof patch[key] === "boolean") clean[key] = patch[key];
    }
    await updateUserSettings(viewer.id, clean);
    refresh(["/settings"]);
    return { ok: true as const };
  } catch (error) {
    return fail(error);
  }
}

export async function updateProfileAction(input: {
  name: string;
  handle: string;
  bio: string;
  location: string;
  website: string;
  pronouns: string;
  interests: string[];
}) {
  try {
    const viewer = await requireUser();
    const parsed = profileSchema.safeParse(input);
    if (!parsed.success) {
      return fail(parsed.error.issues[0]?.message ?? "Check your profile details.");
    }
    const result = await updateProfile(viewer.id, parsed.data);
    refresh(["/settings", `/u/${result.handle}`]);
    return { ok: true as const, ...result };
  } catch (error) {
    return fail(error);
  }
}

export async function updateProfileImagesAction(input: {
  avatar?: string;
  cover?: string;
}) {
  try {
    const viewer = await requireUser();
    const result = await updateProfileImages(viewer.id, input);
    refresh(["/settings", `/u/${viewer.handle}`]);
    return { ok: true as const, ...result };
  } catch (error) {
    return fail(error);
  }
}

export async function setNowStatusAction(
  input: { text: string; emoji: string; hours: number } | null,
) {
  try {
    const viewer = await requireUser();
    if (input) {
      const parsed = nowSchema.safeParse(input);
      if (!parsed.success) return fail("Write a short status first.");
      await setNowStatus(viewer.id, parsed.data);
    } else {
      await setNowStatus(viewer.id, null);
    }
    refresh();
    return { ok: true as const };
  } catch (error) {
    return fail(error);
  }
}

export async function createCollectionAction(input: {
  name: string;
  description: string;
}) {
  try {
    const viewer = await requireUser();
    const parsed = z
      .object({
        name: z.string().trim().min(2, "Name the collection.").max(40),
        description: z.string().trim().max(120).default(""),
      })
      .safeParse(input);
    if (!parsed.success) {
      return fail(parsed.error.issues[0]?.message ?? "Check the collection.");
    }
    const result = await createCollection(viewer.id, parsed.data);
    revalidatePath("/bookmarks");
    return { ok: true as const, ...result };
  } catch (error) {
    return fail(error);
  }
}

export async function reportContentAction(input: {
  targetType: "post" | "comment" | "reel" | "thread" | "user";
  targetId: string;
  reason: string;
  detail: string;
}) {
  try {
    const viewer = await requireUser();
    rateLimit(`report:${viewer.id}`, 5, 60 * 60_000);
    const parsed = reportSchema.safeParse(input);
    if (!parsed.success) {
      return fail(parsed.error.issues[0]?.message ?? "Check the report.");
    }
    const result = await reportContent(viewer.id, parsed.data);
    revalidatePath("/studio/moderation");
    return { ok: true as const, ...result };
  } catch (error) {
    return fail(error);
  }
}

export async function resolveReportAction(
  reportId: string,
  status: "resolved" | "dismissed",
) {
  try {
    const viewer = await requireUser();
    await resolveReport(viewer.id, reportId, status);
    revalidatePath("/studio/moderation");
    return { ok: true as const };
  } catch (error) {
    return fail(error);
  }
}

export async function completeOnboardingAction(input: {
  name: string;
  handle: string;
  bio: string;
  location: string;
  interests: string[];
  followIds: string[];
  orbitIds: string[];
}) {
  try {
    const viewer = await requireUser();
    await completeOnboarding(viewer.id, input);
    refresh([`/u/${viewer.handle}`]);
    return { ok: true as const };
  } catch (error) {
    return fail(error);
  }
}
