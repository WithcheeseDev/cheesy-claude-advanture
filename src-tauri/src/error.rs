//! The only error type allowed to cross the IPC boundary.
//!
//! `commands/` map every internal error (core errors, poisoned locks, etc.)
//! into this enum before returning to the frontend. Never leak raw
//! `std::io::Error`, `anyhow`, or other implementation details across IPC.

#[derive(Debug, thiserror::Error, serde::Serialize)]
#[serde(tag = "kind", content = "message")]
pub enum Error {
    /// Reserved by the frozen IPC error contract for lookup-style command
    /// failures; no command in this skeleton constructs it yet.
    #[allow(dead_code)]
    #[error("not found: {0}")]
    NotFound(String),
    #[error("state error: {0}")]
    State(String),
}
