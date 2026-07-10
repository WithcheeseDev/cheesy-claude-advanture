// contract-version: 3
// Pre-rendered cinematic splash: a single fullscreen video replaces the prior
// CSS sprite cutscene. This module now only holds the video/poster asset
// sources and shared timing/text constants.

import splashCinematicSrc from "../../assets/splash/splash-cinematic.mp4";
import splashPosterSrc from "../../assets/splash/splash-poster.jpg";

export const VIDEO_SRC = splashCinematicSrc;
export const POSTER_SRC = splashPosterSrc;

/** How long the reduced-motion fallback (static poster) is shown before auto-dismiss. */
export const REDUCED_MOTION_DISPLAY_MS = 700;
