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
package.json        bun scripts (dev/build/preview/tauri/test)
index.html          Vite entry
vite.config.ts      envPrefix ["VITE_"]
vitest.config.ts    jsdom, src/**/*.test.{ts,tsx}
tsconfig*.json
public/  src/        frontend  → docs/CODEMAPS/frontend.md
src-tauri/           Rust      → docs/CODEMAPS/src-tauri.md
```

**Build / run**
- Dev: `bun run tauri dev` (full app) · `bun run dev` (Vite only)
- Build: `bun run build` (`tsc && vite build`) · `bun run tauri build`
- Frontend tests: `bun run test` (vitest; not `bun test`)
- Rust tests: `cargo test` (from `src-tauri/`)

**Git state:** 3 commits — `[CA-001][Tauri Init] scaffold` (6a4f6c6) → `[CA-001][Tauri Init] expose modules` (823ea8e) → `[CA-001][Tauri Init] 3-tier suite` (ab083cc). Commit format: `[CA-NNN][Feature] summary`.
<!-- AUTO-GENERATED -->
