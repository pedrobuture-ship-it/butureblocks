//! Terminal real (PTY): roda o programa do aluno com stdin/stdout interativos.

use portable_pty::{native_pty_system, ChildKiller, CommandBuilder, MasterPty, PtySize, SlavePty};
use serde::Serialize;
use std::collections::HashMap;
use std::io::{Read, Write};
use std::sync::atomic::{AtomicU32, Ordering};
use std::sync::{mpsc, Mutex};
use std::time::{Duration, Instant};
use tauri::{AppHandle, Emitter, State};

struct Session {
    master: Box<dyn MasterPty + Send>,
    writer: Box<dyn Write + Send>,
    killer: Option<Box<dyn ChildKiller + Send + Sync>>,
    /// Mantém o slave aberto (sessões "nuas" do depurador) para evitar EIO.
    _slave: Option<Box<dyn SlavePty + Send>>,
}

#[derive(Default)]
pub struct Sessions {
    next: AtomicU32,
    map: Mutex<HashMap<u32, Session>>,
}

#[derive(Serialize, Clone)]
struct PtyData {
    id: u32,
    data: String,
}

#[derive(Serialize, Clone)]
struct PtyExit {
    id: u32,
    code: Option<u32>,
    duration_ms: u64,
    peak_kb: Option<u64>,
}

fn size(cols: u16, rows: u16) -> PtySize {
    PtySize { rows: rows.max(2), cols: cols.max(2), pixel_width: 0, pixel_height: 0 }
}

/// Lê o PTY e emite `pty-data`, cuidando de sequências UTF-8 cortadas no meio.
fn spawn_reader(app: AppHandle, id: u32, mut reader: Box<dyn Read + Send>) -> mpsc::Receiver<()> {
    let (tx, rx) = mpsc::channel();
    std::thread::spawn(move || {
        let mut buf = [0u8; 8192];
        let mut carry: Vec<u8> = Vec::new();
        loop {
            match reader.read(&mut buf) {
                Ok(0) | Err(_) => break,
                Ok(n) => {
                    carry.extend_from_slice(&buf[..n]);
                    let valid = match std::str::from_utf8(&carry) {
                        Ok(_) => carry.len(),
                        Err(e) if e.error_len().is_none() => e.valid_up_to(),
                        Err(_) => carry.len(), // byte inválido: converte com perda
                    };
                    if valid > 0 {
                        let rest = carry.split_off(valid);
                        let text = String::from_utf8_lossy(&carry).into_owned();
                        carry = rest;
                        let _ = app.emit("pty-data", PtyData { id, data: text });
                    }
                }
            }
        }
        let _ = tx.send(());
    });
    rx
}

#[cfg(target_os = "linux")]
fn peak_kb(pid: u32) -> Option<u64> {
    let s = std::fs::read_to_string(format!("/proc/{pid}/status")).ok()?;
    s.lines()
        .find(|l| l.starts_with("VmHWM:"))
        .and_then(|l| l.split_whitespace().nth(1))
        .and_then(|n| n.parse().ok())
}
#[cfg(not(target_os = "linux"))]
fn peak_kb(_pid: u32) -> Option<u64> {
    None
}

#[tauri::command]
pub fn run_program(
    app: AppHandle,
    sessions: State<'_, Sessions>,
    exe: String,
    cwd: Option<String>,
    cols: u16,
    rows: u16,
) -> Result<u32, String> {
    let pair = native_pty_system().openpty(size(cols, rows)).map_err(|e| e.to_string())?;
    let mut cmd = CommandBuilder::new(&exe);
    if let Some(dir) = cwd.filter(|d| !d.is_empty()) {
        cmd.cwd(dir);
    }
    cmd.env("TERM", "xterm-256color");
    let mut child = pair.slave.spawn_command(cmd).map_err(|e| e.to_string())?;
    drop(pair.slave);

    let id = sessions.next.fetch_add(1, Ordering::SeqCst) + 1;
    let reader = pair.master.try_clone_reader().map_err(|e| e.to_string())?;
    let writer = pair.master.take_writer().map_err(|e| e.to_string())?;
    let pid = child.process_id();
    sessions.map.lock().unwrap().insert(
        id,
        Session { master: pair.master, writer, killer: Some(child.clone_killer()), _slave: None },
    );

    let done = spawn_reader(app.clone(), id, reader);
    let started = Instant::now();
    std::thread::spawn(move || {
        let mut peak: Option<u64> = None;
        let status = loop {
            if let Some(pid) = pid {
                if let Some(kb) = peak_kb(pid) {
                    peak = Some(peak.map_or(kb, |p| p.max(kb)));
                }
            }
            match child.try_wait() {
                Ok(Some(st)) => break Some(st),
                Ok(None) => std::thread::sleep(Duration::from_millis(4)),
                Err(_) => break None,
            }
        };
        let duration_ms = started.elapsed().as_millis() as u64;
        // Deixa o leitor drenar a saída restante antes de avisar o fim.
        let _ = done.recv_timeout(Duration::from_millis(400));
        let _ = app.emit(
            "pty-exit",
            PtyExit { id, code: status.map(|s| s.exit_code()), duration_ms, peak_kb: peak },
        );
    });
    Ok(id)
}

#[derive(Serialize)]
pub struct BarePty {
    pub id: u32,
    pub tty: Option<String>,
}

/// PTY sem processo: o GDB usa o caminho do slave como terminal do programa depurado.
#[tauri::command]
pub fn pty_open_bare(
    app: AppHandle,
    sessions: State<'_, Sessions>,
    cols: u16,
    rows: u16,
) -> Result<BarePty, String> {
    let pair = native_pty_system().openpty(size(cols, rows)).map_err(|e| e.to_string())?;
    let id = sessions.next.fetch_add(1, Ordering::SeqCst) + 1;
    // `tty_name` só existe em sistemas Unix; no Windows o depurador usa uma console nova (`new-console`)
    #[cfg(unix)]
    let tty = pair.master.tty_name().map(|p| p.to_string_lossy().into_owned());
    #[cfg(not(unix))]
    let tty: Option<String> = None;
    let reader = pair.master.try_clone_reader().map_err(|e| e.to_string())?;
    let writer = pair.master.take_writer().map_err(|e| e.to_string())?;
    sessions
        .map
        .lock()
        .unwrap()
        .insert(id, Session { master: pair.master, writer, killer: None, _slave: Some(pair.slave) });
    spawn_reader(app, id, reader);
    Ok(BarePty { id, tty })
}

#[tauri::command]
pub fn pty_write(sessions: State<'_, Sessions>, id: u32, data: String) -> Result<(), String> {
    let mut map = sessions.map.lock().unwrap();
    let s = map.get_mut(&id).ok_or("sessão inexistente")?;
    s.writer.write_all(data.as_bytes()).map_err(|e| e.to_string())?;
    s.writer.flush().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn pty_resize(sessions: State<'_, Sessions>, id: u32, cols: u16, rows: u16) -> Result<(), String> {
    let map = sessions.map.lock().unwrap();
    if let Some(s) = map.get(&id) {
        s.master.resize(size(cols, rows)).map_err(|e| e.to_string())?;
    }
    Ok(())
}

/// Encerra o processo (se houver) e libera a sessão.
#[tauri::command]
pub fn pty_close(sessions: State<'_, Sessions>, id: u32) {
    if let Some(mut s) = sessions.map.lock().unwrap().remove(&id) {
        if let Some(k) = s.killer.as_mut() {
            let _ = k.kill();
        }
    }
}
