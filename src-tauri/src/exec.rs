//! Execução não interativa com entrada fixa, usada pelas missões (testes automáticos).

use crate::toolchain::quiet;
use serde::Serialize;
use std::io::{Read, Write};
use std::process::{Command, Stdio};
use std::time::{Duration, Instant};

#[derive(Serialize)]
pub struct Captured {
    pub stdout: String,
    pub stderr: String,
    pub code: Option<i32>,
    pub timed_out: bool,
    pub duration_ms: u64,
}

const MAX_OUT: usize = 256 * 1024;

fn drain<R: Read + Send + 'static>(mut r: R) -> std::thread::JoinHandle<Vec<u8>> {
    std::thread::spawn(move || {
        let mut out = Vec::new();
        let mut buf = [0u8; 8192];
        while let Ok(n) = r.read(&mut buf) {
            if n == 0 {
                break;
            }
            if out.len() < MAX_OUT {
                out.extend_from_slice(&buf[..n]);
            }
        }
        out
    })
}

#[tauri::command]
pub async fn run_captured(exe: String, stdin: String, timeout_ms: u64, cwd: Option<String>) -> Result<Captured, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let mut cmd = Command::new(&exe);
        if let Some(dir) = cwd.filter(|d| !d.is_empty()) {
            std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
            cmd.current_dir(dir);
        }
        cmd.stdin(Stdio::piped()).stdout(Stdio::piped()).stderr(Stdio::piped());
        let start = Instant::now();
        let mut child = quiet(&mut cmd).spawn().map_err(|e| e.to_string())?;
        if let Some(mut si) = child.stdin.take() {
            let data = stdin.into_bytes();
            std::thread::spawn(move || {
                let _ = si.write_all(&data);
            });
        }
        let out = drain(child.stdout.take().unwrap());
        let err = drain(child.stderr.take().unwrap());
        let limit = Duration::from_millis(timeout_ms.clamp(100, 30_000));
        let mut timed_out = false;
        let status = loop {
            match child.try_wait().map_err(|e| e.to_string())? {
                Some(st) => break st,
                None if start.elapsed() > limit => {
                    timed_out = true;
                    let _ = child.kill();
                    break child.wait().map_err(|e| e.to_string())?;
                }
                None => std::thread::sleep(Duration::from_millis(3)),
            }
        };
        Ok(Captured {
            stdout: String::from_utf8_lossy(&out.join().unwrap_or_default()).into_owned(),
            stderr: String::from_utf8_lossy(&err.join().unwrap_or_default()).into_owned(),
            code: status.code(),
            timed_out,
            duration_ms: start.elapsed().as_millis() as u64,
        })
    })
    .await
    .map_err(|e| e.to_string())?
}

#[cfg(test)]
#[cfg(unix)]
mod tests {
    use super::*;

    #[test]
    fn echoes_stdin_and_reports_exit_code() {
        let r = tauri::async_runtime::block_on(run_captured("/bin/cat".into(), "oi\n".into(), 3000, None)).unwrap();
        assert_eq!(r.stdout, "oi\n");
        assert_eq!(r.code, Some(0));
        assert!(!r.timed_out);
    }

    #[test]
    fn kills_runaway_process_on_timeout_and_caps_output() {
        // `yes` imprime para sempre: só o timeout encerra.
        let start = std::time::Instant::now();
        let r = tauri::async_runtime::block_on(run_captured("/usr/bin/yes".into(), String::new(), 300, None)).unwrap();
        assert!(r.timed_out);
        assert!(!r.stdout.is_empty());
        assert!(r.stdout.len() <= MAX_OUT + 8192);
        assert!(start.elapsed() < Duration::from_secs(5));
    }
}
