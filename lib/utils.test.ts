import { describe, expect, it } from "vitest";
import {
  clamp,
  formatCount,
  formatDuration,
  formatRelativeTime,
  handleFromName,
  initials,
  isVideoUrl,
  pluralize,
  safeExternalUrl,
  truncate,
} from "./utils";

describe("formatCount", () => {
  it("leaves counts below a thousand untouched", () => {
    expect(formatCount(0)).toBe("0");
    expect(formatCount(999)).toBe("999");
  });

  it("shortens thousands and millions", () => {
    expect(formatCount(1_000)).toBe("1k");
    expect(formatCount(1_250)).toBe("1.3k");
    expect(formatCount(12_400)).toBe("12k");
    expect(formatCount(1_000_000)).toBe("1m");
  });
});

describe("formatRelativeTime", () => {
  const now = new Date("2026-11-06T12:00:00.000Z");

  it("uses compact relative labels", () => {
    expect(formatRelativeTime("2026-11-06T11:59:40.000Z", now)).toBe("just now");
    expect(formatRelativeTime("2026-11-06T11:58:00.000Z", now)).toBe("2m");
    expect(formatRelativeTime("2026-11-06T09:00:00.000Z", now)).toBe("3h");
    expect(formatRelativeTime("2026-11-04T12:00:00.000Z", now)).toBe("2d");
  });

  it("never returns a future duration", () => {
    expect(formatRelativeTime("2026-11-07T12:00:00.000Z", now)).toBe("just now");
  });
});

describe("identity helpers", () => {
  it("builds initials from the first two words", () => {
    expect(initials("  Maya Chen ")).toBe("MC");
    expect(initials("Aster")).toBe("A");
  });

  it("normalises display names into handles", () => {
    expect(handleFromName("Inês Carvalho")).toBe("inescarvalho");
    expect(handleFromName("Maya Chen 24")).toBe("mayachen24");
    expect(handleFromName("!!!")).toBe("");
  });
});

describe("small formatting utilities", () => {
  it("formats durations", () => {
    expect(formatDuration(0)).toBe("0:00");
    expect(formatDuration(65)).toBe("1:05");
    expect(formatDuration(-4)).toBe("0:00");
  });

  it("pluralises using the short count", () => {
    expect(pluralize(1, "reply")).toBe("1 reply");
    expect(pluralize(12_000, "reply", "replies")).toBe("12k replies");
  });

  it("recognises video urls", () => {
    expect(isVideoUrl("/demo/video/reel1.mp4")).toBe(true);
    expect(isVideoUrl("https://cdn.example.com/clip.webm?x=1")).toBe(true);
    expect(isVideoUrl("/demo/story.jpg")).toBe(false);
  });

  it("allows only http(s) external links", () => {
    expect(safeExternalUrl("https://example.com")).toBe("https://example.com/");
    expect(safeExternalUrl("javascript:alert(1)")).toBeUndefined();
    expect(safeExternalUrl("not a url")).toBeUndefined();
    expect(safeExternalUrl(undefined)).toBeUndefined();
  });

  it("clamps values and truncates text", () => {
    expect(clamp(11, 0, 10)).toBe(10);
    expect(clamp(-2, 0, 10)).toBe(0);
    expect(truncate("short", 20)).toBe("short");
    expect(truncate("a longer sentence", 8)).toBe("a longer…");
  });
});
