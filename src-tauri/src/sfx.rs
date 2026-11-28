//! Efeitos sonoros no Linux. O WebView (WebKitGTK) depende de plugins do GStreamer que muita máquina não tem
//! (o erro típico é "autoaudiosink not found"), então o som é gerado no frontend e tocado aqui por um
//! reprodutor do sistema: `pw-play` (PipeWire), `paplay` (PulseAudio) ou `aplay` (ALSA).

use base64::Engine;
use std::collections::HashMap;
use std::io::Write;
use std::path::{Path, PathBuf};
use std::process::{Child, ChildStdin, Command, Stdio};
use std::sync::mpsc::{channel, Receiver, Sender};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};
use tauri::{AppHandle, Manager, State};

/// Taxa dos sons (igual à do frontend).
pub const RATE: u32 = 32000;
/// Tamanho de cada bloco enviado ao reprodutor: 10 ms.
const CHUNK: usize = 320;
/// Quanto à frente do relógio o mixer escreve: o atraso do som é mais ou menos isso.
const AHEAD_MS: u64 = 25;

const PLAYERS: &[(&str, &[&str])] = &[("pw-play", &[]), ("paplay", &[]), ("aplay", &["-q"])];

/// Primeiro reprodutor encontrado nas pastas do PATH.
pub fn find_players(path_var: &str) -> Vec<(PathBuf, &'static [&'static str])> {
    let dirs: Vec<PathBuf> = std::env::split_paths(path_var).collect();
    let mut out = Vec::new();
    for (name, args) in PLAYERS {
        if let Some(p) = dirs.iter().map(|d| d.join(name)).find(|p| p.is_file()) {
            out.push((p, *args));
        }
    }
    out
}

fn fnv(data: &[u8]) -> u64 {
    let mut h: u64 = 0xcbf29ce484222325;
    for b in data {
        h ^= *b as u64;
        h = h.wrapping_mul(0x100000001b3);
    }
    h
}

fn play_file(players: Vec<(PathBuf, &'static [&'static str])>, file: &Path) {
    let file = file.to_path_buf();
    // fora da thread do comando: o som toca sem travar o app, e se um reprodutor falhar tenta o próximo
    std::thread::spawn(move || {
        for (bin, args) in players {
            let ok = Command::new(&bin)
                .args(args)
                .arg(&file)
                .stdin(Stdio::null())
                .stdout(Stdio::null())
                .stderr(Stdio::null())
                .status()
                .map(|s| s.success())
                .unwrap_or(false);
            if ok {
                return;
            }
        }
    });
}

/// Toca um WAV (em base64). Devolve o nome do reprodutor usado ou o motivo de não haver som.
#[tauri::command]
pub fn play_wav(app: AppHandle, wav_b64: String) -> Result<String, String> {
    if cfg!(not(target_os = "linux")) {
        return Err("reprodução nativa só no Linux".into());
    }
    let bytes = base64::engine::general_purpose::STANDARD.decode(wav_b64.as_bytes()).map_err(|e| e.to_string())?;
    let path_var = std::env::var("PATH").unwrap_or_default();
    let players = find_players(&path_var);
    let first = players.first().map(|(p, _)| p.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default());
    let Some(first) = first else {
        return Err("nenhum reprodutor de áudio encontrado (instale pipewire, pulseaudio-utils ou alsa-utils)".into());
    };
    let dir = app.path().app_cache_dir().map_err(|e| e.to_string())?.join("sfx");
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    let file = dir.join(format!("{:016x}.wav", fnv(&bytes)));
    if !file.exists() {
        std::fs::write(&file, &bytes).map_err(|e| e.to_string())?;
    }
    play_file(players, &file);
    Ok(first)
}

/* ───────────── mixer: um único reprodutor sempre aberto, sons misturados com baixa latência ───────────── */

struct Voice {
    data: Arc<Vec<i16>>,
    pos: usize,
    gain: f32,
}

struct Mixer {
    tx: Sender<Voice>,
    name: String,
}

/// Sons já enviados pelo frontend (PCM mono 16 bits a 32 kHz) e o mixer, criado só no primeiro uso.
#[derive(Default)]
pub struct Sfx {
    bank: Mutex<HashMap<String, Arc<Vec<i16>>>>,
    mixer: Mutex<Option<Mixer>>,
}

/// Comandos para tocar PCM cru lido da entrada padrão, do mais ao menos preferido.
fn raw_players(path_var: &str) -> Vec<(PathBuf, Vec<String>)> {
    let rate = RATE.to_string();
    let dirs: Vec<PathBuf> = std::env::split_paths(path_var).collect();
    let find = |n: &str| dirs.iter().map(|d| d.join(n)).find(|p| p.is_file());
    let mut v = Vec::new();
    if let Some(p) = find("pw-cat") {
        v.push((p, ["-p", "--raw", "--format", "s16", "--rate", &rate, "--channels", "1", "--latency", "30ms", "-"].map(String::from).to_vec()));
    }
    if let Some(p) = find("paplay") {
        v.push((p, ["--raw", "--format=s16le", &format!("--rate={rate}"), "--channels=1", "--latency-msec=30"].map(String::from).to_vec()));
    }
    if let Some(p) = find("aplay") {
        v.push((p, ["-q", "-t", "raw", "-f", "S16_LE", "-r", &rate, "-c", "1", "-B", "30000"].map(String::from).to_vec()));
    }
    v
}

fn spawn_player(path_var: &str) -> Option<(Child, ChildStdin, String)> {
    for (bin, args) in raw_players(path_var) {
        let Ok(mut child) = Command::new(&bin).args(&args).stdin(Stdio::piped()).stdout(Stdio::null()).stderr(Stdio::null()).spawn() else {
            continue;
        };
        // um reprodutor que não aceita os argumentos sai na hora; se continua vivo, serve
        std::thread::sleep(Duration::from_millis(150));
        if matches!(child.try_wait(), Ok(None)) {
            if let Some(stdin) = child.stdin.take() {
                let name = bin.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default();
                return Some((child, stdin, name));
            }
        }
        let _ = child.kill();
    }
    None
}

/// Soma as vozes ativas em um bloco de 10 ms. Devolve os bytes (16 bits, little-endian).
fn mix_chunk(voices: &mut Vec<Voice>) -> Vec<u8> {
    let mut acc = [0f32; CHUNK];
    for v in voices.iter_mut() {
        let n = (v.data.len() - v.pos).min(CHUNK);
        for (i, a) in acc.iter_mut().take(n).enumerate() {
            *a += v.data[v.pos + i] as f32 * v.gain;
        }
        v.pos += n;
    }
    voices.retain(|v| v.pos < v.data.len());
    let mut out = Vec::with_capacity(CHUNK * 2);
    for a in acc {
        out.extend_from_slice(&(a.clamp(-32768.0, 32767.0) as i16).to_le_bytes());
    }
    out
}

fn mixer_loop(rx: Receiver<Voice>, mut child: Child, mut stdin: ChildStdin) {
    let mut voices: Vec<Voice> = Vec::new();
    loop {
        if voices.is_empty() {
            match rx.recv() {
                Ok(v) => voices.push(v),
                Err(_) => break, // o app fechou
            }
        }
        // novo trecho de áudio: relógio zerado (o reprodutor ficou em silêncio enquanto esperávamos)
        let start = Instant::now();
        let mut written: u64 = 0;
        while !voices.is_empty() {
            while let Ok(v) = rx.try_recv() {
                voices.push(v);
            }
            let chunk = mix_chunk(&mut voices);
            if stdin.write_all(&chunk).is_err() {
                let _ = child.kill();
                return;
            }
            written += 1;
            // fica só ~25 ms à frente do relógio, para sons novos entrarem rápido
            let due = start + Duration::from_millis((written * 10).saturating_sub(AHEAD_MS));
            let now = Instant::now();
            if due > now {
                std::thread::sleep(due - now);
            }
        }
        // fecha o trecho com um pouco de silêncio, para o reprodutor não "engolir" o fim do som
        let _ = stdin.write_all(&vec![0u8; CHUNK * 2 * 3]);
    }
    let _ = child.kill();
}

fn start_mixer() -> Result<Mixer, String> {
    let path_var = std::env::var("PATH").unwrap_or_default();
    let (child, stdin, name) = spawn_player(&path_var).ok_or("nenhum reprodutor de áudio aceita som contínuo (instale pipewire, pulseaudio-utils ou alsa-utils)")?;
    let (tx, rx) = channel();
    std::thread::spawn(move || mixer_loop(rx, child, stdin));
    Ok(Mixer { tx, name })
}

/// Guarda um som (PCM mono 16 bits a 32 kHz, em base64) para tocar depois pelo nome.
#[tauri::command]
pub fn sfx_register(state: State<'_, Sfx>, id: String, pcm_b64: String) -> Result<(), String> {
    let raw = base64::engine::general_purpose::STANDARD.decode(pcm_b64.as_bytes()).map_err(|e| e.to_string())?;
    let pcm: Vec<i16> = raw.chunks_exact(2).map(|b| i16::from_le_bytes([b[0], b[1]])).collect();
    state.bank.lock().unwrap().insert(id, Arc::new(pcm));
    Ok(())
}

/// Toca um som já guardado, com ganho (0 a 1). Vários sons se misturam.
#[tauri::command]
pub fn sfx_play(state: State<'_, Sfx>, id: String, gain: f32) -> Result<String, String> {
    if cfg!(not(target_os = "linux")) {
        return Err("reprodução nativa só no Linux".into());
    }
    let data = state.bank.lock().unwrap().get(&id).cloned().ok_or_else(|| format!("som '{id}' não registrado"))?;
    let mut guard = state.mixer.lock().unwrap();
    for attempt in 0..2 {
        if guard.is_none() {
            *guard = Some(start_mixer()?);
        }
        let m = guard.as_ref().ok_or("sem mixer")?;
        let voice = Voice { data: data.clone(), pos: 0, gain: gain.clamp(0.0, 4.0) };
        match m.tx.send(voice) {
            Ok(()) => return Ok(m.name.clone()),
            Err(_) if attempt == 0 => *guard = None, // o reprodutor morreu: recria uma vez
            Err(e) => return Err(e.to_string()),
        }
    }
    Err("mixer indisponível".into())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn finds_players_in_path_order_of_preference() {
        let d = std::env::temp_dir().join(format!("cbuture-sfx-{}", std::process::id()));
        std::fs::create_dir_all(&d).unwrap();
        std::fs::write(d.join("aplay"), "").unwrap();
        std::fs::write(d.join("paplay"), "").unwrap();
        let found = find_players(&d.to_string_lossy());
        let names: Vec<String> = found.iter().map(|(p, _)| p.file_name().unwrap().to_string_lossy().into_owned()).collect();
        assert_eq!(names, vec!["paplay", "aplay"]);
        assert!(find_players("/definitely/not/here").is_empty());
        let _ = std::fs::remove_dir_all(&d);
    }

    #[test]
    fn mixer_sums_voices_and_clips_and_drops_finished() {
        let a = Arc::new(vec![1000i16; 400]);
        let b = Arc::new(vec![-300i16; 100]);
        let mut v = vec![Voice { data: a, pos: 0, gain: 1.0 }, Voice { data: b, pos: 0, gain: 2.0 }];
        let out = mix_chunk(&mut v);
        assert_eq!(out.len(), CHUNK * 2);
        // primeiras amostras: 1000 + (-300 * 2) = 400; depois que a voz curta acaba, só 1000
        assert_eq!(i16::from_le_bytes([out[0], out[1]]), 400);
        assert_eq!(i16::from_le_bytes([out[2 * 150], out[2 * 150 + 1]]), 1000);
        assert_eq!(v.len(), 1, "a voz curta termina e sai");
        let mut loud = vec![Voice { data: Arc::new(vec![30000i16; 10]), pos: 0, gain: 4.0 }];
        let o = mix_chunk(&mut loud);
        assert_eq!(i16::from_le_bytes([o[0], o[1]]), 32767, "satura em vez de dar a volta");
        assert!(loud.is_empty());
    }

    #[test]
    fn raw_players_follow_preference() {
        let d = std::env::temp_dir().join(format!("cbuture-sfx-raw-{}", std::process::id()));
        std::fs::create_dir_all(&d).unwrap();
        std::fs::write(d.join("aplay"), "").unwrap();
        std::fs::write(d.join("pw-cat"), "").unwrap();
        let names: Vec<String> = raw_players(&d.to_string_lossy()).iter().map(|(p, _)| p.file_name().unwrap().to_string_lossy().into_owned()).collect();
        assert_eq!(names, vec!["pw-cat", "aplay"]);
        let _ = std::fs::remove_dir_all(&d);
    }

    #[test]
    fn same_sound_hashes_to_same_file() {
        assert_eq!(fnv(b"abc"), fnv(b"abc"));
        assert_ne!(fnv(b"abc"), fnv(b"abd"));
    }
}
