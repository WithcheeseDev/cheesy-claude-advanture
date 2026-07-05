//! Pure domain logic for the `workflow` example vertical.
//!
//! ZERO `tauri::` imports here — this module is unit-testable with plain
//! `cargo test`, no app instance required.

use serde::Serialize;

/// Application identity info surfaced to the frontend.
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AppInfo {
    pub name: String,
    pub version: String,
}

/// A single collab-team run, as tracked by the visualization loop.
#[derive(Debug, Clone, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TeamRun {
    pub id: String,
    pub team: String,
    pub status: String,
}

/// Builds the [`AppInfo`] payload from the crate's own package metadata.
pub fn app_info(name: &str, version: &str) -> AppInfo {
    AppInfo {
        name: name.to_string(),
        version: version.to_string(),
    }
}

/// Returns the seeded stub set of team runs used for this skeleton.
///
/// A real activity stream (reading collab-team output) is roadmap step 2.
pub fn seed_runs() -> Vec<TeamRun> {
    vec![
        TeamRun {
            id: "run-001".to_string(),
            team: "lazy-business-team-collab".to_string(),
            status: "in_progress".to_string(),
        },
        TeamRun {
            id: "run-002".to_string(),
            team: "lazy-business-team-collab".to_string(),
            status: "completed".to_string(),
        },
    ]
}

/// Returns the current list of team runs, given the runs currently held in state.
///
/// Pure passthrough today (no filtering/validation needed for the stub), but
/// kept as an explicit seam so business rules land here, not in `commands/`.
pub fn list_runs(runs: &[TeamRun]) -> Vec<TeamRun> {
    runs.to_vec()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn app_info_maps_name_and_version_through() {
        let info = app_info("cheesy-claude-advanture", "0.1.0");

        assert_eq!(info.name, "cheesy-claude-advanture");
        assert_eq!(info.version, "0.1.0");
    }

    #[test]
    fn seed_runs_returns_non_empty_stub_data() {
        let runs = seed_runs();

        assert!(!runs.is_empty());
        assert!(runs.iter().all(|run| !run.id.is_empty()));
    }

    #[test]
    fn list_runs_returns_all_provided_runs_unmodified() {
        let seeded = seed_runs();

        let listed = list_runs(&seeded);

        assert_eq!(listed.len(), seeded.len());
        assert_eq!(listed, seeded);
    }

    #[test]
    fn list_runs_on_empty_slice_returns_empty_vec() {
        let listed = list_runs(&[]);

        assert!(listed.is_empty());
    }
}
