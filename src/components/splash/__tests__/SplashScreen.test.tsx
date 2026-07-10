// contract-version: 2
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SplashScreen from "../SplashScreen";
import { REDUCED_MOTION_DISPLAY_MS } from "../scenes";

describe("SplashScreen", () => {
  beforeEach(() => {
    // jsdom doesn't implement playback; stub so `video.play()` resolves.
    window.HTMLMediaElement.prototype.play = vi.fn().mockResolvedValue(undefined);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("calls onDone when the skip button is clicked", async () => {
    const user = userEvent.setup();
    const onDone = vi.fn();

    render(<SplashScreen onDone={onDone} />);

    await user.click(screen.getByRole("button", { name: /skip/i }));

    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("calls onDone once when the video finishes playing", () => {
    const onDone = vi.fn();

    const { container } = render(<SplashScreen onDone={onDone} />);
    const video = container.querySelector("video") as HTMLVideoElement;

    act(() => {
      video.dispatchEvent(new Event("ended"));
      video.dispatchEvent(new Event("ended"));
    });

    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("calls onDone when the video fails to load", () => {
    const onDone = vi.fn();

    const { container } = render(<SplashScreen onDone={onDone} />);
    const video = container.querySelector("video") as HTMLVideoElement;

    act(() => {
      video.dispatchEvent(new Event("error"));
    });

    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("shows the poster and calls onDone after the reduced-motion hold when reduced motion is preferred", () => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn().mockReturnValue({
        matches: true,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }),
    );
    vi.useFakeTimers();
    const onDone = vi.fn();

    const { container } = render(<SplashScreen onDone={onDone} />);

    expect(container.querySelector("video")).toBeNull();
    expect(container.querySelector("img.splash-poster")).not.toBeNull();

    act(() => {
      vi.advanceTimersByTime(REDUCED_MOTION_DISPLAY_MS);
    });

    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("attempts unmuted playback first", () => {
    const onDone = vi.fn();

    const { container } = render(<SplashScreen onDone={onDone} />);
    const video = container.querySelector("video") as HTMLVideoElement;

    expect(video.muted).toBe(false);
    expect(vi.mocked(window.HTMLMediaElement.prototype.play)).toHaveBeenCalledTimes(1);
  });

  it("retries muted playback when unmuted autoplay is rejected", async () => {
    let callCount = 0;
    window.HTMLMediaElement.prototype.play = vi.fn().mockImplementation(() => {
      callCount += 1;
      return callCount === 1 ? Promise.reject(new Error("blocked")) : Promise.resolve(undefined);
    });
    const onDone = vi.fn();

    const { container } = render(<SplashScreen onDone={onDone} />);
    const video = container.querySelector("video") as HTMLVideoElement;

    await waitFor(() => expect(vi.mocked(window.HTMLMediaElement.prototype.play)).toHaveBeenCalledTimes(2));

    expect(video.muted).toBe(true);
    expect(container.querySelector("img.splash-poster")).toBeNull();
    expect(onDone).not.toHaveBeenCalled();
  });

  it("does not retry muted playback after the component unmounts", async () => {
    let rejectPlay: (reason: unknown) => void = () => {};
    const playMock = vi.fn().mockImplementation(
      () =>
        new Promise((_resolve, reject) => {
          rejectPlay = reject;
        }),
    );
    window.HTMLMediaElement.prototype.play = playMock;
    const onDone = vi.fn();

    const { container, unmount } = render(<SplashScreen onDone={onDone} />);
    const video = container.querySelector("video") as HTMLVideoElement;

    unmount();
    await act(async () => {
      rejectPlay(new Error("blocked"));
      await Promise.resolve();
    });

    expect(playMock).toHaveBeenCalledTimes(1);
    expect(video.muted).toBe(false);
  });

  it("falls back to the poster and calls onDone when both unmuted and muted autoplay are blocked", async () => {
    const playMock = vi.fn().mockRejectedValue(new Error("blocked"));
    window.HTMLMediaElement.prototype.play = playMock;
    const onDone = vi.fn();

    const { container } = render(<SplashScreen onDone={onDone} />);

    await waitFor(() => expect(playMock).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(container.querySelector("img.splash-poster")).not.toBeNull());
    await waitFor(() => expect(onDone).toHaveBeenCalledTimes(1), {
      timeout: REDUCED_MOTION_DISPLAY_MS + 500,
    });
  });
});
