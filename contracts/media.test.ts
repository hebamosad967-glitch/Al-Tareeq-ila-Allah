import { describe, expect, it } from "vitest";
import { detectMediaType, isSafeHttpUrl, toVideoEmbed } from "./media";

describe("media helpers", () => {
  it("يرفض الروابط غير http/https", () => {
    expect(isSafeHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeHttpUrl("data:text/html,x")).toBe(false);
    expect(isSafeHttpUrl("https://a.com/x.png")).toBe(true);
  });

  it("يكتشف النوع من الامتداد أو المنصة", () => {
    expect(detectMediaType("https://a.com/p.JPG?x=1")).toBe("image");
    expect(detectMediaType("https://a.com/v.mp4")).toBe("video");
    expect(detectMediaType("https://youtu.be/abc")).toBe("video");
    expect(detectMediaType("https://a.com/page")).toBeUndefined();
  });

  it("يحوّل يوتيوب وفيميو لروابط تضمين", () => {
    expect(
      toVideoEmbed("https://www.youtube.com/watch?v=abc123").src
    ).toContain("/embed/abc123");
    expect(toVideoEmbed("https://youtu.be/xyz").kind).toBe("iframe");
    expect(toVideoEmbed("https://vimeo.com/12345").src).toBe(
      "https://player.vimeo.com/video/12345"
    );
    expect(toVideoEmbed("https://a.com/v.mp4")).toEqual({
      kind: "file",
      src: "https://a.com/v.mp4",
    });
  });
});
