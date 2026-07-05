pub mod commands;
pub mod core;
pub mod error;

use std::sync::Mutex;

use core::workflow_service::TeamRun;

/// Application state, registered once via `.manage()`.
///
/// `std::sync::Mutex` (not `tokio::sync::Mutex`): the lock is only ever held
/// synchronously (lock → clone out → drop) and never across an `.await`
/// point. Revisit if a future async data source holds this lock across await.
pub struct AppState {
    pub runs: Mutex<Vec<TeamRun>>,
}

impl AppState {
    fn new() -> Self {
        Self {
            runs: Mutex::new(core::workflow_service::seed_runs()),
        }
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(AppState::new())
        .invoke_handler(tauri::generate_handler![
            commands::workflow::get_app_info,
            commands::workflow::list_team_runs,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
