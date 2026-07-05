//! Thin IPC handlers for the `workflow` example vertical.
//!
//! No business logic lives here — parse args (none, in this skeleton),
//! delegate to `core::workflow_service`, and map any failure into the
//! single [`crate::error::Error`] type that crosses IPC.

use tauri::State;

use crate::core::workflow_service::{self, AppInfo, TeamRun};
use crate::error::Error;
use crate::AppState;

#[tauri::command]
pub fn get_app_info() -> Result<AppInfo, Error> {
    Ok(workflow_service::app_info(
        env!("CARGO_PKG_NAME"),
        env!("CARGO_PKG_VERSION"),
    ))
}

#[tauri::command]
pub fn list_team_runs(state: State<'_, AppState>) -> Result<Vec<TeamRun>, Error> {
    let runs = state
        .runs
        .lock()
        .map_err(|_| Error::State("team run registry lock was poisoned".to_string()))?;

    Ok(workflow_service::list_runs(&runs))
}
