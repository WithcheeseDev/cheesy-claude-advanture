<!-- AUTO-GENERATED -->
# CODEMAP — root

Tauri v2.11 desktop app (native Mac window) to visualize collab-team working flows in a 2D-game style. Two-layer clean architecture, 3-tier tests.

**Stack:** Tauri v2.11 (Rust, edition 2021) · React 19 + Vite 7 + TS ~5.8 · Vitest 3 + jsdom (frontend) · `tauri::test` + `cargo test` (Rust).

**Entry points**
- `src-tauri/src/main.rs` — OS binary shim → `tauri_app_lib::run()`.
- `src-tauri/src/lib.rs` — composition root (`AppState`, single `invoke_handler`).
- `src/main.tsx` → `src/App.tsx` — React root, IPC-wired view.

**Top-level layout**
```
package.json        npm scripts (dev/build/preview/tauri/test)
index.html          Vite entry
vite.config.ts      envPrefix ["VITE_"]
vitest.config.ts    jsdom, src/**/*.test.{ts,tsx}
tsconfig*.json
public/  src/        frontend  → docs/CODEMAPS/frontend.md
src-tauri/           Rust      → docs/CODEMAPS/src-tauri.md
```

**Build / run**
- Dev: `npm run tauri dev` (full app) · `npm run dev` (Vite only)
- Build: `npm run build` (`tsc && vite build`) · `npm run tauri build`
- Frontend tests: `npx vitest run` (a.k.a. `npm run test`)
- Rust tests: `cargo test` (from `src-tauri/`)

**Git state:** 3 commits — `[CA-001][Tauri Init] scaffold` (6a4f6c6) → `[CA-001][Tauri Init] expose modules` (823ea8e) → `[CA-001][Tauri Init] 3-tier suite` (ab083cc). Commit format: `[CA-NNN][Feature] summary`.
<!-- AUTO-GENERATED -->
