<!-- AUTO-GENERATED -->
# CODEMAP — frontend (src/)

React 19 + Vite 7 + TS. IPC-wired view over Tauri commands; no store/router.

**Layout**
```
src/main.tsx                    React root, mounts <App />
src/App.tsx                     IPC-wired view: invoke("get_app_info") +
                                invoke("list_team_runs") in useEffect on mount;
                                local useState (appInfo, teamRuns, error)
src/App.css                     styles
src/vite-env.d.ts               Vite type shims
src/assets/react.svg
src/__tests__/workflow.mockipc.test.ts   Tier 3: @tauri-apps/api/mocks mockIPC()
                                contract tests (asserts {kind,message} error shape)
```

**IPC contract (frontend side):** command names snake_case; payload fields camelCase; errors always tagged `{kind, message}`, never bare string.

**Config**
- `vite.config.ts` — `envPrefix: ["VITE_"]` (only VITE_ vars exposed to client).
- `vitest.config.ts` — jsdom env, includes `src/**/*.test.{ts,tsx}`.

**Tests:** `bun run test` (vitest; not `bun test`). mockIPC is the practical E2E ceiling on macOS (WKWebView WebDriver unsupported).
<!-- AUTO-GENERATED -->
