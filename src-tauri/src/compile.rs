//! Compilação (arquivo único ou projeto) e checagem de sintaxe ao vivo.

use crate::toolchain::{cached, quiet};
use serde::Serialize;
use std::io::Write;
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::time::Instant;
use tauri::{AppHandle, Manager};

#[derive(Serialize)]
pub struct CompileResult {
    pub ok: bool,
    pub stderr: String,
    pub exe: Option<String>,
    pub duration_ms: u64,
}

pub(crate) fn out_dir(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_cache_dir()
        .map_err(|e| e.to_string())?
        .join("builds");
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir)
}

pub(crate) fn hash(s: &str) -> u64 {
    // FNV-1a: estável entre execuções (DefaultHasher não é).
    let mut h: u64 = 0xcbf29ce484222325;
    for b in s.bytes() {
        h ^= b as u64;
        h = h.wrapping_mul(0x100000001b3);
    }
    h
}

pub(crate) fn base_cmd(cc: &str) -> Command {
    let mut cmd = Command::new(cc);
    cmd.env("LC_ALL", "C").env("LANGUAGE", "en").env("LANG", "C");
    cmd
}

pub fn exe_name(files: &[String]) -> String {
    let first = Path::new(&files[0])
        .file_stem()
        .map(|s| s.to_string_lossy().into_owned())
        .unwrap_or_else(|| "programa".into());
    let tag = format!("{:08x}", hash(&files.join("|")) & 0xffff_ffff);
    let ext = if cfg!(windows) { ".exe" } else { "" };
    format!("{first}-{tag}{ext}")
}

#[tauri::command]
/// `no_warn`: sem avisos do GCC (o C que o tradutor de Python gera não é escrito pelo aluno).
pub async fn compile(app: AppHandle, files: Vec<String>, std: Option<String>, no_warn: Option<bool>) -> Result<CompileResult, String> {
    if files.is_empty() {
        return Err("nenhum arquivo para compilar".into());
    }
    let tc = cached(&app).ok_or("compilador não encontrado")?;
    let exe = out_dir(&app)?.join(exe_name(&files));
    tauri::async_runtime::spawn_blocking(move || {
        let start = Instant::now();
        let _ = std::fs::remove_file(&exe);
        let mut cmd = base_cmd(&tc.cc);
        cmd.args(["-g", "-O0", "-fno-diagnostics-color"]);
        if no_warn.unwrap_or(false) {
            cmd.arg("-w");
        } else {
            cmd.args(["-Wall", "-Wextra"]);
        }
        if let Some(s) = std.filter(|s| !s.is_empty()) {
            cmd.arg(format!("-std={s}"));
        }
        cmd.args(&files).arg("-o").arg(&exe).arg("-lm");
        if cfg!(windows) {
            cmd.arg("-static");
        }
        let out = quiet(&mut cmd).output().map_err(|e| e.to_string())?;
        let stderr = String::from_utf8_lossy(&out.stderr).into_owned();
        let ok = out.status.success() && exe.exists();
        Ok(CompileResult {
            ok,
            stderr,
            exe: ok.then(|| exe.to_string_lossy().into_owned()),
            duration_ms: start.elapsed().as_millis() as u64,
        })
    })
    .await
    .map_err(|e| e.to_string())?
}

/// Checagem rápida (sem gerar binário) do texto do editor, via stdin.
#[tauri::command]
pub async fn check_syntax(app: AppHandle, source: String, std: Option<String>) -> Result<String, String> {
    let Some(tc) = cached(&app) else { return Ok(String::new()) };
    tauri::async_runtime::spawn_blocking(move || {
        let mut cmd = base_cmd(&tc.cc);
        cmd.args(["-fsyntax-only", "-Wall", "-Wextra", "-fno-diagnostics-color", "-x", "c"]);
        if let Some(s) = std.filter(|s| !s.is_empty()) {
            cmd.arg(format!("-std={s}"));
        }
        cmd.arg("-")
            .stdin(Stdio::piped())
            .stdout(Stdio::null())
            .stderr(Stdio::piped());
        let mut child = quiet(&mut cmd).spawn().map_err(|e| e.to_string())?;
        if let Some(mut stdin) = child.stdin.take() {
            let _ = stdin.write_all(source.as_bytes());
        }
        let out = child.wait_with_output().map_err(|e| e.to_string())?;
        Ok(String::from_utf8_lossy(&out.stderr).into_owned())
    })
    .await
    .map_err(|e| e.to_string())?
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn exe_name_is_stable_and_distinguishes_projects() {
        let a = exe_name(&["/tmp/x/main.c".into()]);
        assert_eq!(a, exe_name(&["/tmp/x/main.c".into()]));
        assert_ne!(a, exe_name(&["/tmp/y/main.c".into()]));
        assert!(a.starts_with("main-"));
        assert_ne!(a, exe_name(&["/tmp/x/main.c".into(), "/tmp/x/util.c".into()]));
    }
}
