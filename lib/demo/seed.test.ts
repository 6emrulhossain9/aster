import { describe, expect, it } from "vitest";
import { createSeed } from "./seed";

const seed = createSeed();
const userIds = new Set(seed.users.map((user) => user.id));

describe("demo seed integrity", () => {
  it("is a complete, current demo document", () => {
    expect(seed.version).toBe(2);
    expect(userIds.has(seed.defaultUserId)).toBe(true);
    expect(seed.users.length).toBeGreaterThanOrEqual(10);
    expect(seed.posts.length).toBeGreaterThan(10);
    expect(seed.communities.length).toBeGreaterThan(5);
    expect(seed.threads.length).toBeGreaterThan(5);
  });

  it("only references known users", () => {
    const references = [
      ...seed.posts.map((post) => post.authorId),
      ...seed.comments.map((comment) => comment.authorId),
      ...seed.reels.map((reel) => reel.authorId),
      ...seed.stories.map((story) => story.authorId),
      ...seed.threads.map((thread) => thread.authorId),
      ...seed.threadReplies.map((reply) => reply.authorId),
      ...seed.messages.map((message) => message.senderId),
      ...seed.notifications.map((notification) => notification.userId),
    ];
    expect(references.filter((id) => !userIds.has(id))).toEqual([]);
  });

  it("keeps posts attached to real communities and comments attached to real targets", () => {
    const communityIds = new Set(seed.communities.map((community) => community.id));
    const postIds = new Set(seed.posts.map((post) => post.id));
    const reelIds = new Set(seed.reels.map((reel) => reel.id));

    expect(
      seed.posts
        .filter((post) => post.communityId && !communityIds.has(post.communityId))
        .map((post) => post.id),
    ).toEqual([]);

    expect(
      seed.comments
        .filter((comment) =>
          comment.targetType === "post"
            ? !postIds.has(comment.targetId)
            : !reelIds.has(comment.targetId),
        )
        .map((comment) => comment.id),
    ).toEqual([]);
  });

  it("keeps threads attached to a real community forum", () => {
    const forums = new Map(
      seed.communities.flatMap((community) =>
        community.forums.map((forum) => [`${community.id}:${forum.id}`, forum] as const),
      ),
    );
    expect(
      seed.threads
        .filter((thread) => !forums.has(`${thread.communityId}:${thread.forumId}`))
        .map((thread) => thread.id),
    ).toEqual([]);
  });

  it("contains a pending message request for the default persona", () => {
    const request = seed.conversations.find(
      (conversation) => conversation.requestFor === seed.defaultUserId,
    );
    expect(request).toBeDefined();
    expect(request?.memberIds).toContain(seed.defaultUserId);
  });

  it("gives every conversation at least one message", () => {
    const withMessages = new Set(seed.messages.map((message) => message.conversationId));
    expect(
      seed.conversations
        .filter((conversation) => !withMessages.has(conversation.id))
        .map((conversation) => conversation.id),
    ).toEqual([]);
  });
});
