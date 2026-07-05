// contract-version: 2 (no change to Rust IPC payload/error shapes; v1->v2 only affects invoke() command-name casing on the JS side)
// Tier 1 — core/ unit tests, plain `cargo test`, ZERO tauri::.
// STAGED as an external integration-test file (src-tauri/tests/core_workflow_service.rs) rather
// than an inline `#[cfg(test)] mod tests` inside workflow_service.rs, to avoid editing dev-P1's
// product file. Move this file verbatim to src-tauri/tests/core_workflow_service.rs once landed.
//
// STATUS (updated post-scaffold-landing probe): confirmed via `cargo test --test` that
// `mod core;` in lib.rs is currently PRIVATE (E0603) — this file will NOT compile until
// dev-P1 changes `mod core;` -> `pub mod core;` (defect reported, see SendMessage log /
// qa-state-P1-scaffold.md). Signatures below are CONFIRMED against the landed source
// (crate lib name `tauri_app_lib`; `app_info` takes explicit name/version args — the
// Cargo.toml-metadata assertion moved to tier-2 commands_workflow.rs, since that's where
// `env!(CARGO_PKG_NAME/VERSION)` is actually supplied to the pure fn).
//
// Existing dev-P1 inline tests (core/workflow_service.rs `#[cfg(test)] mod tests`, verified
// via `cargo test --lib`: 4 passed) already cover: app_info name/version passthrough,
// seed_runs non-empty, list_runs unmodified-equality, list_runs empty-slice. This file adds
// boundary/adversarial cases dev's suite does NOT cover (independence principle) rather than
// duplicating them.

use tauri_app_lib::core::workflow_service::{app_info, list_runs, TeamRun};

fn make_run(id: &str, team: &str, status: &str) -> TeamRun {
    TeamRun {
        id: id.to_string(),
        team: team.to_string(),
        status: status.to_string(),
    }
}

// --- app_info() ---

#[test]
fn app_info_passes_through_empty_strings_without_panicking() {
    // boundary dev's suite doesn't cover: empty-string inputs.
    let info = app_info("", "");
    assert_eq!(info.name, "");
    assert_eq!(info.version, "");
}

#[test]
fn app_info_passes_through_unicode_and_special_characters_unmodified() {
    // adversarial: guards against any accidental normalization/truncation.
    let info = app_info("チーズ-app 🧀", "1.0.0-rc.1+build.42");
    assert_eq!(info.name, "チーズ-app 🧀");
    assert_eq!(info.version, "1.0.0-rc.1+build.42");
}

// --- list_runs() ---
// dev-P1's own inline tests already cover unmodified-equality (single seeded set) and the
// empty-slice case via derived PartialEq — not duplicated here. Adding order-preservation
// with fresh non-seed data, a larger set, and call-purity, which dev's suite doesn't assert.

#[test]
fn list_runs_preserves_order_for_arbitrary_non_seed_input() {
    // implied boundary: contract doesn't say sorted — verify no incidental reordering,
    // using data distinct from the app's own seed_runs() stub.
    let seed = vec![
        make_run("z", "team-z", "running"),
        make_run("a", "team-a", "idle"),
    ];
    let result = list_runs(&seed);
    assert_eq!(result[0].id, "z");
    assert_eq!(result[1].id, "a");
}

#[test]
fn list_runs_handles_larger_input_without_dropping_or_duplicating_rows() {
    // boundary: N > 2 (dev's tests use N=2 seed rows) — catches an off-by-one slice bug.
    let seed: Vec<TeamRun> = (0..25)
        .map(|i| make_run(&format!("run-{i}"), "team", "running"))
        .collect();
    let result = list_runs(&seed);
    assert_eq!(result.len(), 25);
    assert_eq!(result[24].id, "run-24");
}

#[test]
fn list_runs_is_pure_no_hidden_mutation_across_calls() {
    // adversarial: a pure fn per contract — repeated calls with the same input
    // must be deterministic (catches hidden internal counters/state).
    let seed = vec![make_run("1", "alpha", "running")];
    let first = list_runs(&seed);
    let second = list_runs(&seed);
    assert_eq!(first.len(), second.len());
    assert_eq!(first[0].id, second[0].id);
}
