import { z } from "zod";

export const emailSchema = z.string().trim().email("Enter a valid email address.");
export const passwordSchema = z
  .string()
  .min(8, "Use at least 8 characters.")
  .max(72, "That password is too long.");

export const signInSchema = z.object({
  email: z.string().trim().min(1, "Enter your email or handle."),
  password: z.string().min(1, "Enter your password."),
});

export const signUpSchema = z.object({
  name: z.string().trim().min(2, "Tell us what to call you.").max(60),
  email: emailSchema,
  password: passwordSchema,
  age: z.literal("on", {
    error: "You need to confirm you meet the minimum age.",
  }),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(60),
  handle: z
    .string()
    .trim()
    .min(2, "Handles need at least two characters.")
    .max(24)
    .regex(/^[a-zA-Z0-9_.]+$/, "Use letters, numbers, dots, or underscores."),
  bio: z.string().trim().max(240).default(""),
  location: z.string().trim().max(80).default(""),
  website: z.string().trim().max(120).default(""),
  pronouns: z.string().trim().max(24).default(""),
  interests: z.array(z.string().trim().min(1).max(32)).max(10).default([]),
});

export const postSchema = z
  .object({
    body: z.string().trim().max(2000).default(""),
    visibility: z.enum(["public", "followers", "close", "community"]),
    communityId: z.string().optional(),
    tags: z.array(z.string().trim().min(1).max(32)).max(5).default([]),
    pollQuestion: z.string().trim().max(140).optional(),
    pollOptions: z.array(z.string().trim().min(1).max(80)).max(4).optional(),
    media: z
      .array(
        z.object({
          id: z.string(),
          type: z.enum(["image", "video"]),
          url: z.string().min(1),
          poster: z.string().optional(),
          alt: z.string().max(280),
          width: z.number().optional(),
          height: z.number().optional(),
          duration: z.number().optional(),
        }),
      )
      .max(4)
      .default([]),
  })
  .superRefine((value, ctx) => {
    if (!value.body && value.media.length === 0 && !value.pollQuestion) {
      ctx.addIssue({
        code: "custom",
        message: "Add a thought, an image, or a poll before posting.",
        path: ["body"],
      });
    }
    if (value.visibility === "community" && !value.communityId) {
      ctx.addIssue({
        code: "custom",
        message: "Choose a community for this post.",
        path: ["communityId"],
      });
    }
    if (value.pollQuestion && (value.pollOptions?.length ?? 0) < 2) {
      ctx.addIssue({
        code: "custom",
        message: "A poll needs at least two options.",
        path: ["pollOptions"],
      });
    }
  });

export const commentSchema = z.object({
  body: z.string().trim().min(1, "Write something first.").max(600),
  parentId: z.string().optional(),
});

export const messageSchema = z.object({
  body: z.string().trim().min(1, "Write a message first.").max(2000),
});

export const threadSchema = z.object({
  communityId: z.string().min(1),
  forumId: z.string().min(1),
  title: z.string().trim().min(6, "Give the thread a clear title.").max(140),
  body: z.string().trim().min(10, "Add a little more context.").max(4000),
});

export const replySchema = z.object({
  body: z.string().trim().min(1, "Write a reply first.").max(2000),
});

export const communitySchema = z.object({
  name: z.string().trim().min(3, "Community names need three characters.").max(48),
  tagline: z.string().trim().min(6, "Add a short tagline.").max(80),
  description: z.string().trim().min(20, "Describe who this room is for.").max(600),
  category: z.string().trim().min(2).max(48),
});

export const reportSchema = z.object({
  targetType: z.enum(["post", "comment", "reel", "thread", "user"]),
  targetId: z.string().min(1),
  reason: z.string().min(1).max(80),
  detail: z.string().trim().max(500).default(""),
});

export const onboardingSchema = z.object({
  name: z.string().trim().min(2).max(60),
  handle: z
    .string()
    .trim()
    .min(2)
    .max(24)
    .regex(/^[a-zA-Z0-9_.]+$/),
  bio: z.string().trim().max(240).default(""),
  location: z.string().trim().max(80).default(""),
  interests: z.array(z.string()).max(10),
  followIds: z.array(z.string()).max(30),
  orbitIds: z.array(z.string()).max(30),
});

export const nowSchema = z.object({
  text: z.string().trim().max(80),
  emoji: z.string().trim().max(8),
  hours: z.coerce.number().min(1).max(12),
});

export function tagsFromInput(value: string) {
  return [
    ...new Set(
      value
        .split(/[,\s]+/)
        .map((tag) => tag.replace(/^#/, "").trim().toLowerCase())
        .filter((tag) => tag.length > 0 && tag.length <= 32),
    ),
  ].slice(0, 5);
}
