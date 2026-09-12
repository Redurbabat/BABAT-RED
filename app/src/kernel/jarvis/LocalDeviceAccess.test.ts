import { afterEach, describe, expect, it, vi } from "vitest";
import { LocalDeviceAccess, MAX_PREVIEW_BYTES, MAX_SELECTED_FILES, previewKind } from "./LocalDeviceAccess";

function screen() {
  const track = Object.assign(new EventTarget(), { stop: vi.fn(), readyState: "live" });
  const stream = { getTracks: () => [track], getVideoTracks: () => [track] } as unknown as MediaStream;
  return { stream, track };
}
afterEach(() => vi.restoreAllMocks());

describe("local device access is opt-in and session-bound", () => {
  it("starts without any files, stream or persistent permission", () => {
    const access = new LocalDeviceAccess();
    expect(access.getSnapshot()).toMatchObject({ files: [], screen: null, choosingScreen: false });
    expect(() => access.preview("unknown")).toThrow();
  });
  it("selects exactly the chosen files, replaces selection and revokes URLs", () => {
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:test-preview");
    const revoke = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    const access = new LocalDeviceAccess();
    access.selectFiles([new File(["picture"], "test.png", { type: "image/png" })]);
    const id = access.getSnapshot().files[0].id;
    expect(access.preview(id)).toBe("blob:test-preview");
    access.selectFiles([new File(["note"], "test.txt", { type: "text/plain" })]);
    expect(access.getSnapshot().files.map((file) => file.name)).toEqual(["test.txt"]);
    expect(revoke).toHaveBeenCalledWith("blob:test-preview");
    expect(() => access.preview(id)).toThrow();
    access.stopAll();
    expect(access.getSnapshot().files).toEqual([]);
  });
  it("rejects active documents and unknown MIME types", () => {
    for (const type of ["text/html", "image/svg+xml", "application/pdf", "", "image/png;extra"]) expect(previewKind(type)).toBe(null);
    expect(previewKind("image/jpeg")).toBe("image");
    expect(previewKind("video/mp4")).toBe("video");
    const access = new LocalDeviceAccess();
    access.selectFiles([new File(["<svg/>"], "unsafe.svg", { type: "image/svg+xml" })]);
    expect(() => access.preview(access.getSnapshot().files[0].id)).toThrow();
  });
  it("bounds preview size and selection without losing the previous selection", () => {
    const access = new LocalDeviceAccess();
    const file = new File([], "large.png", { type: "image/png" });
    Object.defineProperty(file, "size", { value: MAX_PREVIEW_BYTES + 1 });
    access.selectFiles([file]);
    expect(() => access.preview(access.getSnapshot().files[0].id)).toThrow(/128/);
    expect(() => access.selectFiles(Array(MAX_SELECTED_FILES + 1).fill(file))).toThrow();
    expect(access.getSnapshot().files).toHaveLength(1);
  });
  it("stops all tracks and revokes files independently", async () => {
    const access = new LocalDeviceAccess();
    const { stream, track } = screen();
    access.selectFiles([new File([], "file.txt")]);
    await access.startScreen(async () => stream);
    access.revokeFiles();
    expect(access.getSnapshot().screen).toBe(stream);
    access.stopScreen();
    expect(track.stop).toHaveBeenCalledTimes(1);
    expect(access.getSnapshot().screen).toBe(null);
  });
  it("stops a late OS picker result after Stop was pressed", async () => {
    const access = new LocalDeviceAccess();
    const { stream, track } = screen();
    let resolve!: (value: MediaStream) => void;
    const pending = access.startScreen(() => new Promise((done) => { resolve = done; }));
    expect(access.getSnapshot().choosingScreen).toBe(true);
    access.stopAll();
    resolve(stream);
    await pending;
    expect(track.stop).toHaveBeenCalledTimes(1);
    expect(access.getSnapshot()).toMatchObject({ screen: null, choosingScreen: false });
  });
  it("does not open duplicate capture pickers", async () => {
    const access = new LocalDeviceAccess();
    const { stream } = screen();
    await access.startScreen(async () => stream);
    const capture = vi.fn();
    await access.startScreen(capture);
    expect(capture).not.toHaveBeenCalled();
    access.stopAll();
  });
  it("honours the browser Stop sharing control", async () => {
    const access = new LocalDeviceAccess();
    const { stream, track } = screen();
    await access.startScreen(async () => stream);
    track.dispatchEvent(new Event("ended"));
    expect(access.getSnapshot().screen).toBe(null);
    expect(track.stop).toHaveBeenCalledOnce();
  });
  it("resets pending state on denied permission", async () => {
    const access = new LocalDeviceAccess();
    await expect(access.startScreen(async () => { throw new DOMException("Denied", "NotAllowedError"); })).rejects.toThrow();
    expect(access.getSnapshot()).toMatchObject({ screen: null, choosingScreen: false });
  });
  it("rejects empty capture streams", async () => {
    const access = new LocalDeviceAccess();
    const stop = vi.fn();
    await expect(access.startScreen(async () => ({ getVideoTracks: () => [], getTracks: () => [{ stop }] }) as unknown as MediaStream)).rejects.toThrow();
    expect(stop).toHaveBeenCalledOnce();
    expect(access.getSnapshot().screen).toBe(null);
  });
});
