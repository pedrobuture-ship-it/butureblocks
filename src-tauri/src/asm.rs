//! Modo Assembly: monta e liga arquivos `.s` (x86-64, sintaxe Intel) com o mesmo GCC do modo C.
//!
//! Sem compilador novo: `gcc` chama o `as` com `-msyntax=intel -mnaked-reg`, então o aluno
//! escreve `mov rax, 5` sem precisar de `.intel_syntax noprefix` nem de `%` nos registradores.

use crate::compile::{base_cmd, exe_name, hash, out_dir, CompileResult};
use crate::toolchain::{cached, quiet};
use std::io::Write;
use std::path::{Path, PathBuf};
use std::process::Stdio;
use std::time::Instant;
use tauri::AppHandle;

/// Biblioteca Buture (`print_int`, `read_int`…): uma versão por sistema (convenções de chamada diferentes).
pub const RUNTIME: &str = if cfg!(windows) {
    include_str!("../runtime/rt_win.s")
} else {
    include_str!("../runtime/rt_linux.s")
};

/// `-Wa,` repassa opções ao montador.
pub fn as_flags() -> String {
    let mut f = String::from("-Wa,-msyntax=intel,-mnaked-reg");
    if cfg!(not(windows)) {
        f.push_str(",--noexecstack");
    }
    f
}

fn null_device() -> &'static str {
    if cfg!(windows) {
        "NUL"
    } else {
        "/dev/null"
    }
}

/// Monta a biblioteca uma vez e reaproveita o `.o` (o nome leva o hash do conteúdo).
fn ensure_runtime(cc: &str, dir: &Path) -> Result<PathBuf, String> {
    let tag = format!("{:08x}", hash(RUNTIME) & 0xffff_ffff);
    let obj = dir.join(format!("buture_rt-{tag}.o"));
    if obj.exists() {
        return Ok(obj);
    }
    let src = dir.join(format!("buture_rt-{tag}.s"));
    std::fs::write(&src, RUNTIME).map_err(|e| e.to_string())?;
    let mut cmd = base_cmd(cc);
    cmd.arg("-c").arg(as_flags()).arg(&src).arg("-o").arg(&obj);
    let out = quiet(&mut cmd).output().map_err(|e| e.to_string())?;
    if !out.status.success() || !obj.exists() {
        return Err(format!("biblioteca Buture: {}", String::from_utf8_lossy(&out.stderr)));
    }
    Ok(obj)
}

/// Monta e liga. Aceita `.s` e também `.c` (o harness dos exercícios é um `main` em C).
#[tauri::command]
pub async fn compile_asm(app: AppHandle, files: Vec<String>) -> Result<CompileResult, String> {
    if files.is_empty() {
        return Err("nenhum arquivo para montar".into());
    }
    let tc = cached(&app).ok_or("compilador não encontrado")?;
    let dir = out_dir(&app)?;
    let exe = dir.join(exe_name(&files));
    tauri::async_runtime::spawn_blocking(move || {
        let start = Instant::now();
        let rt = ensure_runtime(&tc.cc, &dir)?;
        let _ = std::fs::remove_file(&exe);
        // arquivos .c (o harness dos exercícios) viram .o à parte: as opções do montador são para assembly Intel
        let mut inputs: Vec<String> = Vec::new();
        for f in &files {
            if f.to_ascii_lowercase().ends_with(".c") {
                let stem = Path::new(f).file_stem().map(|x| x.to_string_lossy().into_owned()).unwrap_or_else(|| "c".into());
                let obj = dir.join(format!("{stem}-{:08x}.o", hash(f) & 0xffff_ffff));
                let mut cc = base_cmd(&tc.cc);
                cc.args(["-c", "-g", "-O0", "-w", "-fno-diagnostics-color"]).arg(f).arg("-o").arg(&obj);
                let o = quiet(&mut cc).output().map_err(|e| e.to_string())?;
                if !o.status.success() {
                    return Ok(CompileResult {
                        ok: false,
                        stderr: String::from_utf8_lossy(&o.stderr).into_owned(),
                        exe: None,
                        duration_ms: start.elapsed().as_millis() as u64,
                    });
                }
                inputs.push(obj.to_string_lossy().into_owned());
            } else {
                inputs.push(f.clone());
            }
        }
        let mut cmd = base_cmd(&tc.cc);
        cmd.args(["-g", "-O0", "-w", "-fno-diagnostics-color"]);
        cmd.arg(as_flags());
        if cfg!(windows) {
            cmd.arg("-static");
        } else {
            cmd.arg("-no-pie");
        }
        for f in &inputs {
            // o gcc não conhece a extensão .asm: diz que é assembly só para esse arquivo
            if f.to_ascii_lowercase().ends_with(".asm") {
                cmd.args(["-x", "assembler"]).arg(f).args(["-x", "none"]);
            } else {
                cmd.arg(f);
            }
        }
        // `main` do aluno é chamado por um invólucro da biblioteca que preserva os registradores do C
        cmd.arg(&rt).arg("-Wl,--wrap=main").arg("-o").arg(&exe).arg("-lm");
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

/// Checagem rápida (só montar, sem ligar) do texto do editor: pega mnemônico errado, operando inválido etc.
#[tauri::command]
pub async fn check_asm(app: AppHandle, source: String) -> Result<String, String> {
    let Some(tc) = cached(&app) else { return Ok(String::new()) };
    tauri::async_runtime::spawn_blocking(move || {
        let mut cmd = base_cmd(&tc.cc);
        cmd.args(["-c", "-x", "assembler", "-"]).arg(as_flags()).arg("-o").arg(null_device());
        cmd.stdin(Stdio::piped()).stdout(Stdio::null()).stderr(Stdio::piped());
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

/// Gera o assembly (sintaxe Intel) que o GCC produz para um programa em C. `opt` é 0, 1, 2 ou 3.
#[tauri::command]
pub async fn emit_asm(app: AppHandle, source: String, opt: u8, std: Option<String>) -> Result<String, String> {
    let tc = cached(&app).ok_or("compilador não encontrado")?;
    tauri::async_runtime::spawn_blocking(move || {
        let mut cmd = base_cmd(&tc.cc);
        cmd.args(["-S", "-masm=intel", "-g", "-fno-diagnostics-color"]);
        cmd.arg(format!("-O{}", opt.min(3)));
        // sem ruído para o iniciante: nada de endbr64, desenrolar de pilha, canário ou PIC
        cmd.args(["-fno-asynchronous-unwind-tables", "-fcf-protection=none", "-fno-stack-protector", "-fno-pie", "-fno-ident"]);
        if let Some(s) = std.filter(|s| !s.is_empty()) {
            cmd.arg(format!("-std={s}"));
        }
        cmd.args(["-x", "c", "-", "-o", "-"]);
        cmd.stdin(Stdio::piped()).stdout(Stdio::piped()).stderr(Stdio::piped());
        let mut child = quiet(&mut cmd).spawn().map_err(|e| e.to_string())?;
        if let Some(mut stdin) = child.stdin.take() {
            let _ = stdin.write_all(source.as_bytes());
        }
        let out = child.wait_with_output().map_err(|e| e.to_string())?;
        if out.status.success() {
            Ok(String::from_utf8_lossy(&out.stdout).into_owned())
        } else {
            Err(String::from_utf8_lossy(&out.stderr).into_owned())
        }
    })
    .await
    .map_err(|e| e.to_string())?
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::process::Command;

    fn gcc_ok() -> bool {
        Command::new("gcc").arg("--version").output().map(|o| o.status.success()).unwrap_or(false)
    }

    #[test]
    fn flags_use_intel_syntax_without_prefix() {
        let f = as_flags();
        assert!(f.contains("-msyntax=intel") && f.contains("-mnaked-reg"));
        assert_eq!(f.contains("--noexecstack"), cfg!(not(windows)));
    }

    #[test]
    fn runtime_exports_every_documented_routine() {
        for name in ["print_int", "print_uint", "print_hex", "print_str", "print_char", "print_nl", "read_int", "read_char", "__wrap_main"] {
            assert!(RUNTIME.contains(&format!(".globl {name}")), "falta {name}");
        }
    }

    /// No CI roda também no Windows: é o único teste automático da biblioteca Buture de lá.
    #[test]
    fn runtime_assembles_and_hello_runs() {
        if !gcc_ok() {
            return;
        }
        let dir = std::env::temp_dir().join(format!("cbuture-asm-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        let rt = dir.join("rt.s");
        let hello = dir.join("h.s");
        std::fs::write(&rt, RUNTIME).unwrap();
        // usa rbx de propósito: o invólucro da biblioteca tem de proteger o resto do programa
        std::fs::write(&hello, "    .globl main\n    .text\nmain:\n    mov rbx, 42\n    mov rdi, rbx\n    call print_int\n    call print_nl\n    xor eax, eax\n    ret\n").unwrap();
        let exe = dir.join("h");
        let link = if cfg!(windows) { "-static" } else { "-no-pie" };
        let out = Command::new("gcc").arg(link).arg(as_flags()).arg(&hello).arg(&rt).arg("-Wl,--wrap=main").arg("-o").arg(&exe).output().unwrap();
        assert!(out.status.success(), "{}", String::from_utf8_lossy(&out.stderr));
        let run = Command::new(&exe).output().unwrap();
        assert_eq!(String::from_utf8_lossy(&run.stdout).trim(), "42");
        let _ = std::fs::remove_dir_all(&dir);
    }
}
