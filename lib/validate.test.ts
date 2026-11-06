import { describe, expect, it } from "vitest";
import {
  commentSchema,
  onboardingSchema,
  postSchema,
  profileSchema,
  signUpSchema,
  tagsFromInput,
} from "./validate";

describe("signUpSchema", () => {
  it("requires the age confirmation", () => {
    const result = signUpSchema.safeParse({
      name: "Maya Chen",
      email: "maya@example.com",
      password: "orbitlight",
      age: undefined,
    });
    expect(result.success).toBe(false);
  });

  it("accepts a complete signup", () => {
    const result = signUpSchema.safeParse({
      name: "Maya Chen",
      email: "maya@example.com",
      password: "orbitlight",
      age: "on",
    });
    expect(result.success).toBe(true);
  });
});

describe("profileSchema", () => {
  it("rejects handles with unsupported characters", () => {
    const result = profileSchema.safeParse({
      name: "Maya Chen",
      handle: "maya chen",
    });
    expect(result.success).toBe(false);
  });

  it("applies sensible defaults", () => {
    const result = profileSchema.parse({ name: "Maya Chen", handle: "maya" });
    expect(result.bio).toBe("");
    expect(result.interests).toEqual([]);
  });
});

describe("postSchema", () => {
  it("rejects an empty post", () => {
    const result = postSchema.safeParse({ visibility: "public" });
    expect(result.success).toBe(false);
  });

  it("rejects a community post without a room", () => {
    const result = postSchema.safeParse({
      body: "A thought for the room",
      visibility: "community",
    });
    expect(result.success).toBe(false);
  });

  it("requires two poll options", () => {
    const result = postSchema.safeParse({
      visibility: "public",
      pollQuestion: "Which one?",
      pollOptions: ["Only this"],
    });
    expect(result.success).toBe(false);
  });

  it("accepts a text-only post", () => {
    const result = postSchema.safeParse({
      body: "A thought worth keeping",
      visibility: "public",
    });
    expect(result.success).toBe(true);
  });
});

describe("content limits", () => {
  it("rejects empty comments", () => {
    expect(commentSchema.safeParse({ body: "   " }).success).toBe(false);
  });

  it("bounds onboarding handles", () => {
    const result = onboardingSchema.safeParse({
      name: "Maya Chen",
      handle: "maya",
      interests: [],
      followIds: [],
      orbitIds: [],
    });
    expect(result.success).toBe(true);
  });
});

describe("tagsFromInput", () => {
  it("normalises, de-duplicates, and caps tags", () => {
    expect(tagsFromInput("#Design, design  FILM\n#coffee")).toEqual([
      "design",
      "film",
      "coffee",
    ]);
    expect(tagsFromInput("one two three four five six seven")).toHaveLength(5);
  });
});
