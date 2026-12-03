//! Detecção e instalação do compilador (GCC / Clang).

use serde::Serialize;
use std::path::{Path, PathBuf};
use std::process::Command;
use std::sync::Mutex;
use tauri::{AppHandle, Emitter, Manager};

#[derive(Serialize, Clone, Debug)]
pub struct Toolchain {
    pub cc: String,
    pub version: String,
    pub gdb: Option<String>,
    pub managed: bool,
}

/// Evita janelas de console piscando no Windows.
pub fn quiet(cmd: &mut Command) -> &mut Command {
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(0x0800_0000);
    }
    cmd
}

fn exe(name: &str) -> String {
    if cfg!(windows) {
        format!("{name}.exe")
    } else {
        name.to_string()
    }
}

fn first_line(cc: &str) -> Option<String> {
    let mut cmd = Command::new(cc);
    cmd.arg("--version");
    let out = quiet(&mut cmd).output().ok()?;
    if !out.status.success() {
        return None;
    }
    String::from_utf8_lossy(&out.stdout)
        .lines()
        .next()
        .map(|s| s.trim().to_string())
}

fn managed_dir(app: &AppHandle) -> Option<PathBuf> {
    app.path().app_data_dir().ok().map(|d| d.join("toolchain"))
}

fn managed_bin(app: &AppHandle) -> Option<PathBuf> {
    let bin = managed_dir(app)?.join("mingw64").join("bin");
    bin.join(exe("gcc")).exists().then_some(bin)
}

fn find_gdb(next_to: Option<&Path>) -> Option<String> {
    if let Some(dir) = next_to {
        let p = dir.join(exe("gdb"));
        if p.exists() {
            return Some(p.to_string_lossy().into_owned());
        }
    }
    let mut cmd = Command::new(exe("gdb"));
    cmd.arg("--version");
    quiet(&mut cmd)
        .output()
        .ok()
        .filter(|o| o.status.success())
        .map(|_| exe("gdb"))
}

pub fn detect(app: &AppHandle) -> Option<Toolchain> {
    if let Some(bin) = managed_bin(app) {
        let cc = bin.join(exe("gcc")).to_string_lossy().into_owned();
        if let Some(version) = first_line(&cc) {
            return Some(Toolchain { gdb: find_gdb(Some(&bin)), cc, version, managed: true });
        }
    }
    for name in ["gcc", "cc", "clang"] {
        let cc = exe(name);
        if let Some(version) = first_line(&cc) {
            return Some(Toolchain { gdb: find_gdb(None), cc, version, managed: false });
        }
    }
    None
}

/// Resultado da detecção guardado em memória: detectar roda `gcc --version` e
/// `gdb --version` (~80 ms), caro demais para cada checagem ao vivo.
#[derive(Default)]
pub struct ToolchainCache(Mutex<Option<Option<Toolchain>>>);

pub fn cached(app: &AppHandle) -> Option<Toolchain> {
    let state = app.state::<ToolchainCache>();
    let mut guard = state.0.lock().unwrap();
    if let Some(v) = guard.as_ref() {
        return v.clone();
    }
    let v = detect(app);
    *guard = Some(v.clone());
    v
}

fn refresh(app: &AppHandle) -> Option<Toolchain> {
    let v = detect(app);
    *app.state::<ToolchainCache>().0.lock().unwrap() = Some(v.clone());
    v
}

/// Detecta de novo (botão "Verificar de novo" e abertura do app).
#[tauri::command]
pub async fn toolchain_detect(app: AppHandle) -> Option<Toolchain> {
    tauri::async_runtime::spawn_blocking(move || refresh(&app)).await.ok().flatten()
}

/// Dica de instalação do compilador para a distro Linux atual.
#[tauri::command]
pub fn toolchain_hint() -> String {
    if cfg!(windows) {
        return "windows".into();
    }
    let release = std::fs::read_to_string("/etc/os-release").unwrap_or_default().to_lowercase();
    let has = |k: &str| release.contains(k);
    let cmd = if has("arch") || has("manjaro") || has("endeavour") {
        "sudo pacman -S gcc gdb"
    } else if has("fedora") || has("rhel") || has("centos") {
        "sudo dnf install gcc gdb"
    } else if has("suse") {
        "sudo zypper install gcc gdb"
    } else if has("alpine") {
        "sudo apk add build-base gdb"
    } else {
        "sudo apt install build-essential gdb"
    };
    cmd.to_string()
}

#[derive(Serialize, Clone)]
struct Progress {
    stage: String,
    done: u64,
    total: u64,
}

fn progress(app: &AppHandle, stage: &str, done: u64, total: u64) {
    let _ = app.emit("toolchain-progress", Progress { stage: stage.into(), done, total });
}

/// Baixa o WinLibs (GCC + GDB para Windows) na primeira execução.
fn install_blocking(app: &AppHandle) -> Result<(), String> {
    use std::io::{Read, Write};
    let dir = managed_dir(app).ok_or("sem pasta de dados")?;
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;

    progress(app, "consultando", 0, 0);
    let client = reqwest::blocking::Client::builder()
        .user_agent("ButureBlocks")
        .build()
        .map_err(|e| e.to_string())?;
    let rel: serde_json::Value = client
        .get("https://api.github.com/repos/brechtsanders/winlibs_mingw/releases/latest")
        .send()
        .and_then(|r| r.error_for_status())
        .and_then(|r| r.json())
        .map_err(|e| format!("falha ao consultar release: {e}"))?;
    let assets = rel["assets"].as_array().ok_or("release sem assets")?;
    let asset = assets
        .iter()
        .find(|a| {
            let n = a["name"].as_str().unwrap_or("");
            n.starts_with("winlibs-x86_64-posix-seh-gcc-")
                && n.contains("ucrt")
                && n.ends_with(".zip")
        })
        .ok_or("nenhum pacote WinLibs compatível encontrado")?;
    let url = asset["browser_download_url"].as_str().ok_or("asset sem url")?;
    let total = asset["size"].as_u64().unwrap_or(0);

    let zip_path = dir.join("winlibs.zip");
    {
        let mut resp = client
            .get(url)
            .send()
            .and_then(|r| r.error_for_status())
            .map_err(|e| format!("falha no download: {e}"))?;
        let mut file = std::fs::File::create(&zip_path).map_err(|e| e.to_string())?;
        let mut buf = vec![0u8; 256 * 1024];
        let mut done = 0u64;
        let mut last = 0u64;
        loop {
            let n = resp.read(&mut buf).map_err(|e| e.to_string())?;
            if n == 0 {
                break;
            }
            file.write_all(&buf[..n]).map_err(|e| e.to_string())?;
            done += n as u64;
            if done - last > 2 * 1024 * 1024 {
                last = done;
                progress(app, "baixando", done, total);
            }
        }
    }

    progress(app, "extraindo", 0, 0);
    let file = std::fs::File::open(&zip_path).map_err(|e| e.to_string())?;
    let mut archive = zip::ZipArchive::new(file).map_err(|e| e.to_string())?;
    let count = archive.len() as u64;
    for i in 0..archive.len() {
        let mut entry = archive.by_index(i).map_err(|e| e.to_string())?;
        let Some(rel_path) = entry.enclosed_name() else { continue };
        let out = dir.join(rel_path);
        if entry.is_dir() {
            std::fs::create_dir_all(&out).map_err(|e| e.to_string())?;
        } else {
            if let Some(p) = out.parent() {
                std::fs::create_dir_all(p).map_err(|e| e.to_string())?;
            }
            let mut f = std::fs::File::create(&out).map_err(|e| e.to_string())?;
            std::io::copy(&mut entry, &mut f).map_err(|e| e.to_string())?;
        }
        if i % 400 == 0 {
            progress(app, "extraindo", i as u64, count);
        }
    }
    let _ = std::fs::remove_file(&zip_path);
    progress(app, "pronto", 1, 1);
    Ok(())
}

#[tauri::command]
pub async fn toolchain_install(app: AppHandle) -> Result<Option<Toolchain>, String> {
    if !cfg!(windows) {
        return Err("A instalação automática só existe no Windows. Use o comando da sua distro.".into());
    }
    let handle = app.clone();
    tauri::async_runtime::spawn_blocking(move || install_blocking(&handle))
        .await
        .map_err(|e| e.to_string())??;
    Ok(refresh(&app))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn hint_mentions_a_package_manager_on_linux() {
        if cfg!(windows) {
            assert_eq!(toolchain_hint(), "windows");
        } else {
            let h = toolchain_hint();
            assert!(h.contains("gcc") || h.contains("build-")); // pacman/dnf/apt/apk
            assert!(h.contains("gdb"));
        }
    }

    #[test]
    fn exe_adds_extension_only_on_windows() {
        assert_eq!(exe("gcc").ends_with(".exe"), cfg!(windows));
    }
}
