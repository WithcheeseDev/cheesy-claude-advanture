// contract-version: 1
// Minimal vitest + jsdom setup for tier-3 @tauri-apps/api/mocks mockIPC tests.
// react-ts create-tauri-app template ships no test runner — added by qa-P1 per team-lead brief.
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
