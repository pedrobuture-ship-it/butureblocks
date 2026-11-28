//! Ponte para o GDB via GDB/MI. O Rust só repassa linhas; o parse fica no frontend.

use crate::toolchain::{cached, quiet};
use std::io::{BufRead, BufReader, Write};
use std::process::{Child, Command, Stdio};
use std::sync::Mutex;
use tauri::{AppHandle, Emitter, State};

#[derive(Default)]
pub struct Gdb {
    inner: Mutex<Option<GdbProc>>,
}

struct GdbProc {
    child: Child,
    stdin: std::process::ChildStdin,
}

#[tauri::command]
pub fn gdb_start(app: AppHandle, state: State<'_, Gdb>, exe: String) -> Result<(), String> {
    let tc = cached(&app).ok_or("compilador não encontrado")?;
    let gdb = tc.gdb.ok_or("GDB não encontrado (instale o pacote gdb)")?;
    let mut guard = state.inner.lock().unwrap();
    if let Some(mut old) = guard.take() {
        let _ = old.child.kill();
    }
    let mut cmd = Command::new(gdb);
    cmd.args(["--interpreter=mi3", "-q", "-nx"])
        .arg(&exe)
        .env("LC_ALL", "C")
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped());
    let mut child = quiet(&mut cmd).spawn().map_err(|e| e.to_string())?;
    let stdin = child.stdin.take().ok_or("sem stdin")?;
    let stdout = child.stdout.take().ok_or("sem stdout")?;
    // o que o GDB escreve em stderr (falhas ao iniciar o programa, DLLs que faltam…) vira uma linha de log
    if let Some(stderr) = child.stderr.take() {
        let app2 = app.clone();
        std::thread::spawn(move || {
            for line in BufReader::new(stderr).lines().map_while(Result::ok) {
                let _ = app2.emit("gdb-line", format!("&\"{}\\n\"", line.replace('\\', "\\\\").replace('"', "\\\"")));
            }
        });
    }
    std::thread::spawn(move || {
        for line in BufReader::new(stdout).lines().map_while(Result::ok) {
            let _ = app.emit("gdb-line", line);
        }
        let _ = app.emit("gdb-exit", ());
    });
    *guard = Some(GdbProc { child, stdin });
    Ok(())
}

#[tauri::command]
pub fn gdb_send(state: State<'_, Gdb>, command: String) -> Result<(), String> {
    let mut guard = state.inner.lock().unwrap();
    let p = guard.as_mut().ok_or("depurador não iniciado")?;
    writeln!(p.stdin, "{command}").map_err(|e| e.to_string())?;
    p.stdin.flush().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn gdb_stop(state: State<'_, Gdb>) {
    if let Some(mut p) = state.inner.lock().unwrap().take() {
        let _ = writeln!(p.stdin, "-gdb-exit");
        let _ = p.child.kill();
        let _ = p.child.wait();
    }
}
