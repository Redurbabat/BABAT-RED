import { describe, it, expect } from "vitest";
import { parseYtLink, parseZeitstempel, embedUrl } from "../YouTubeLink";

describe("parseZeitstempel", () => {
  it("nackte Sekunden", () => expect(parseZeitstempel("90")).toBe(90));
  it("1h2m3s", () => expect(parseZeitstempel("1h2m3s")).toBe(3723));
  it("2m", () => expect(parseZeitstempel("2m")).toBe(120));
  it("Unsinn → undefined", () => expect(parseZeitstempel("abc")).toBeUndefined());
  it("null → undefined", () => expect(parseZeitstempel(null)).toBeUndefined());
});

describe("parseYtLink", () => {
  it("watch?v=", () => {
    expect(parseYtLink("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toEqual({ videoId: "dQw4w9WgXcQ" });
  });
  it("youtu.be mit Zeitstempel (#72)", () => {
    expect(parseYtLink("https://youtu.be/dQw4w9WgXcQ?t=1m30s")).toEqual({ videoId: "dQw4w9WgXcQ", startS: 90 });
  });
  it("Shorts", () => {
    expect(parseYtLink("https://www.youtube.com/shorts/dQw4w9WgXcQ")).toEqual({ videoId: "dQw4w9WgXcQ" });
  });
  it("music.youtube.com", () => {
    expect(parseYtLink("https://music.youtube.com/watch?v=dQw4w9WgXcQ")).toEqual({ videoId: "dQw4w9WgXcQ" });
  });
  it("Playlist-Link ohne Video", () => {
    const l = parseYtLink("https://www.youtube.com/playlist?list=PLabc123DEF456ghi");
    expect(l.playlistId).toBe("PLabc123DEF456ghi");
    expect(l.videoId).toBeUndefined();
  });
  it("Video + Playlist", () => {
    const l = parseYtLink("https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=PLabc123DEF456ghi");
    expect(l.videoId).toBe("dQw4w9WgXcQ");
    expect(l.playlistId).toBe("PLabc123DEF456ghi");
  });
  it("nackte Video-ID", () => {
    expect(parseYtLink("dQw4w9WgXcQ")).toEqual({ videoId: "dQw4w9WgXcQ" });
  });
  it("fremde Domain → leer", () => {
    expect(parseYtLink("https://vimeo.com/12345")).toEqual({});
  });
  it("Müll → leer", () => {
    expect(parseYtLink("kein link !!")).toEqual({});
  });
});

describe("embedUrl", () => {
  it("privacy-Domain + enablejsapi", () => {
    const u = embedUrl({ videoId: "dQw4w9WgXcQ" });
    expect(u).toContain("youtube-nocookie.com/embed/dQw4w9WgXcQ");
    expect(u).toContain("enablejsapi=1");
  });
  it("Start-Sekunden", () => {
    expect(embedUrl({ videoId: "dQw4w9WgXcQ", startS: 90 })).toContain("start=90");
  });
  it("reine Playlist → videoseries", () => {
    expect(embedUrl({ playlistId: "PLabc123DEF456ghi" })).toContain("videoseries");
  });
});
