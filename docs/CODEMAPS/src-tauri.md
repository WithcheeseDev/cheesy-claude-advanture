<!-- AUTO-GENERATED -->
# CODEMAP — src-tauri (Rust)

Two-layer clean architecture. Dependency direction one-way: `commands/` → `core/`; `error.rs` shared. `core/` forbids any `tauri::` import.

**Layers**
```
src/main.rs              bin shim → tauri_app_lib::run()
src/lib.rs               composition root: AppState { runs: Mutex<Vec<TeamRun>> },
                         Builder + .manage(), single invoke_handler!
                         (get_app_info, list_team_runs); lock never held across .await
src/commands/
  mod.rs                 pub mod workflow;  (//! IPC skin, thin handlers)
  workflow.rs            #[tauri::command] handlers → delegate to core, map errors
src/core/
  mod.rs                 pub mod workflow_service;  (//! ZERO tauri:: permitted)
  workflow_service.rs    pure domain: AppInfo, TeamRun (serde camelCase),
                         seed_runs(); inline #[cfg(test)] (Tier 1)
src/error.rs             enum Error #[serde(tag="kind", content="message")] — {kind,message}
```

**IPC contract:** `Result<T, Error>` (thiserror + Serialize). Command names snake_case (unchanged by Tauri); payload fields camelCase.

**Config**
- `tauri.conf.json` — dev server `http://localhost:1420`.
- `capabilities/default.json` — ACL/permission grants.
- `gen/schemas/` — Tauri-generated ACL schemas (build artifact, not hand-edited).

**Tests (3-tier)**
- Tier 1: inline `#[cfg(test)]` in `core/workflow_service.rs` + `tests/core_workflow_service.rs` (zero `tauri::`).
- Tier 2: `tests/commands_workflow.rs` (`tauri::test` mock_builder/mock_context).
- Run: `cargo test`.

**Hotspots:** `lib.rs` (sole command registration) · `core/workflow_service.rs` (AppInfo/TeamRun shape) · `error.rs` (asserted by 3 test files).
<!-- AUTO-GENERATED -->
