// contract-version: 2
// Pre-rendered cinematic splash screen (React + <video> — NOT Phaser/CSS sprites).
// Plays a fullscreen mp4; falls back to the static poster when reduced motion
// is preferred or when playback can't start (autoplay block / load error).

import { useEffect, useRef, useState } from "react";
import { POSTER_SRC, REDUCED_MOTION_DISPLAY_MS, VIDEO_SRC, WORDMARK_FADE_IN_MS, WORDMARK_TEXT } from "./scenes";
import "./splash.css";

export interface SplashScreenProps {
  readonly onDone: () => void;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true
  );
}

function SkipButton({ onSkip }: { readonly onSkip: () => void }) {
  return (
    <button type="button" className="splash-skip" onClick={onSkip}>
      Skip
    </button>
  );
}

export default function SplashScreen({ onDone }: SplashScreenProps) {
  const [wordmarkVisible, setWordmarkVisible] = useState(false);
  const [posterFallback, setPosterFallback] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const finishedRef = useRef(false);
  const reducedMotion = useRef(prefersReducedMotion()).current;
  const usePosterOnly = reducedMotion || posterFallback;

  const finish = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onDone();
  };

  // Reduced-motion / autoplay-blocked fallback: show the poster and auto-dismiss.
  useEffect(() => {
    if (!usePosterOnly || finishedRef.current) return;

    setWordmarkVisible(true);
    const timer = window.setTimeout(finish, REDUCED_MOTION_DISPLAY_MS);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usePosterOnly]);

  // Attempt playback; fall back to poster if the browser blocks autoplay.
  useEffect(() => {
    if (reducedMotion || finishedRef.current) return;

    const video = videoRef.current;
    if (!video) return;

    try {
      video.play()?.catch(() => {
        setPosterFallback(true);
      });
    } catch {
      setPosterFallback(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion]);

  // Fade the wordmark in near the end of the video.
  useEffect(() => {
    if (usePosterOnly) return;

    const timer = window.setTimeout(() => setWordmarkVisible(true), WORDMARK_FADE_IN_MS);
    return () => window.clearTimeout(timer);
  }, [usePosterOnly]);

  return (
    <div
      className={`splash-root${usePosterOnly ? " splash-reduced-motion" : ""}`}
      role="dialog"
      aria-label="Intro cutscene"
    >
      {usePosterOnly ? (
        <img className="splash-poster" src={POSTER_SRC} alt="" />
      ) : (
        <video
          ref={videoRef}
          className="splash-video"
          src={VIDEO_SRC}
          poster={POSTER_SRC}
          autoPlay
          muted
          playsInline
          onEnded={finish}
          onError={finish}
        />
      )}

      <h1 className={`splash-wordmark${wordmarkVisible ? " splash-wordmark-visible" : ""}`}>
        {WORDMARK_TEXT}
      </h1>

      <SkipButton onSkip={finish} />
    </div>
  );
}
