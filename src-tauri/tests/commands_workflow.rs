// contract-version: 2 (no change to Rust IPC payload/error shapes; v1->v2 only affects invoke() command-name casing on the JS side)
// Tier 2 — command-level integration tests via tauri::test mock app.
// STAGED for src-tauri/tests/commands_workflow.rs. `tauri = { features = ["test"] }` CONFIRMED
// present in dev-P1's Cargo.toml dev-dependencies already.
//
// CONFIRMED crate lib name: `tauri_app_lib` (verified against landed Cargo.toml `[lib] name`).
// STATUS: BLOCKED as of this writing — `mod commands;` / `mod core;` / `mod error;` in lib.rs
// are private (E0603, confirmed via probe compile). This file will not compile until dev-P1
// changes them to `pub mod ...;` (defect reported — see SendMessage log /
// qa-state-P1-scaffold.md). AppState is already `pub` with `pub runs: Mutex<Vec<TeamRun>>`
// (confirmed from landed lib.rs) — no change needed there.

use tauri::test::{mock_builder, mock_context, noop_assets};
use tauri::Manager;
use tauri_app_lib::commands::workflow::{get_app_info, list_team_runs};
use tauri_app_lib::core::workflow_service::TeamRun;
use tauri_app_lib::error::Error;
use tauri_app_lib::AppState;

fn seeded_state(runs: Vec<TeamRun>) -> AppState {
    AppState {
        runs: std::sync::Mutex::new(runs),
    }
}

fn default_seed() -> Vec<TeamRun> {
    vec![TeamRun {
        id: "1".to_string(),
        team: "alpha".to_string(),
        status: "running".to_string(),
    }]
}

// --- get_app_info ---

#[test]
fn get_app_info_returns_ok_with_name_and_version() {
    let _app = mock_builder()
        .manage(seeded_state(default_seed()))
        .build(mock_context(noop_assets()))
        .expect("mock app should build");

    let result = get_app_info();
    let info = result.expect("get_app_info should succeed (contract: infallible happy path)");
    assert_eq!(info.name, env!("CARGO_PKG_NAME"));
    assert_eq!(info.version, env!("CARGO_PKG_VERSION"));
}

// --- list_team_runs ---

#[test]
fn list_team_runs_returns_seeded_non_empty_list() {
    let app = mock_builder()
        .manage(seeded_state(default_seed()))
        .build(mock_context(noop_assets()))
        .expect("mock app should build");

    let state = app.state::<AppState>();
    let result = list_team_runs(state);
    let runs = result.expect("list_team_runs should succeed");
    assert!(
        !runs.is_empty(),
        "seeded list must be non-empty per contract"
    );
    assert_eq!(runs[0].id, "1");
}

#[test]
fn list_team_runs_reflects_exact_managed_state_not_a_hardcoded_literal() {
    // adversarial: proves the command reads AppState rather than returning a literal
    // that happens to coincide with the default seed — a shortcut the dev could take
    // and still pass a naive "returns non-empty list" test.
    let custom = vec![TeamRun {
        id: "custom-1".to_string(),
        team: "zzz".to_string(),
        status: "blocked".to_string(),
    }];
    let app = mock_builder()
        .manage(seeded_state(custom))
        .build(mock_context(noop_assets()))
        .expect("mock app should build");

    let state = app.state::<AppState>();
    let runs = list_team_runs(state).expect("should succeed");
    assert_eq!(runs.len(), 1);
    assert_eq!(runs[0].id, "custom-1");
    assert_eq!(runs[0].team, "zzz");
    assert_eq!(runs[0].status, "blocked");
}

#[test]
fn list_team_runs_multiple_calls_do_not_mutate_or_drain_state() {
    // boundary: calling twice must return the same data both times (no accidental
    // drain/move out of the Mutex-guarded Vec).
    let app = mock_builder()
        .manage(seeded_state(default_seed()))
        .build(mock_context(noop_assets()))
        .expect("mock app should build");

    let state = app.state::<AppState>();
    let first = list_team_runs(state).expect("first call should succeed");
    let state = app.state::<AppState>();
    let second = list_team_runs(state).expect("second call should succeed");
    assert_eq!(first.len(), second.len());
    assert_eq!(first[0].id, second[0].id);
}

// --- Error wire-shape (contract: JS must never see a raw Rust error string) ---
// No skeleton command has a reachable runtime failure (get_app_info is infallible;
// list_team_runs fails only on a poisoned mutex, which we do not contrive). We verify
// the floor at the serialization boundary instead: the Error enum itself must always
// serialize to the tagged {kind, message} shape the contract promises.

#[test]
fn error_not_found_serializes_to_tagged_kind_message_shape() {
    let err = Error::NotFound("run-42".to_string());
    let json = serde_json::to_value(&err).expect("Error must serialize for IPC");
    assert_eq!(json["kind"], "NotFound");
    assert_eq!(json["message"], "run-42");
    assert_eq!(
        json.as_object().map(|o| o.len()),
        Some(2),
        "no extra/leaked internal fields beyond kind+message"
    );
}

#[test]
fn error_state_serializes_to_tagged_kind_message_shape() {
    let err = Error::State("lock poisoned".to_string());
    let json = serde_json::to_value(&err).expect("Error must serialize for IPC");
    assert_eq!(json["kind"], "State");
    assert_eq!(json["message"], "lock poisoned");
}

#[test]
fn error_serializes_as_object_never_as_bare_string() {
    // adversarial: guards against a future refactor swapping the tagged enum for a
    // plain Display/Debug string, which would leak raw Rust internals across IPC.
    let err = Error::NotFound("x".to_string());
    let json = serde_json::to_value(&err).expect("Error must serialize for IPC");
    assert!(
        json.is_object(),
        "error must serialize as a tagged {{kind, message}} object, not a bare string"
    );
}
