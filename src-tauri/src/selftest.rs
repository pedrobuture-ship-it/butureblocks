//! Gancho de autoteste: só existe em builds de debug e só age se BUTURE_SELFTEST apontar para uma pasta.

use std::path::PathBuf;

fn dir() -> Option<PathBuf> {
    if !cfg!(debug_assertions) {
        return None;
    }
    std::env::var("BUTURE_SELFTEST").ok().map(PathBuf::from)
}

fn safe(name: &str) -> bool {
    !name.is_empty() && !name.contains('/') && !name.contains('\\') && !name.contains("..")
}

#[tauri::command]
pub fn selftest_dir() -> Option<String> {
    dir().map(|d| d.to_string_lossy().into_owned())
}

#[tauri::command]
pub fn selftest_write(name: String, content: String) -> Result<(), String> {
    let d = dir().ok_or("selftest desligado")?;
    if !safe(&name) {
        return Err("nome inválido".into());
    }
    std::fs::write(d.join(name), content).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn selftest_exists(name: String) -> bool {
    match dir() {
        Some(d) if safe(&name) => d.join(name).exists(),
        _ => false,
    }
}

#[tauri::command]
pub fn selftest_exit(app: tauri::AppHandle) {
    if dir().is_some() {
        app.exit(0);
    }
}
