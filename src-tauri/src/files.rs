//! Arquivos do usuário: ler, salvar, listar projeto.

use serde::Serialize;
use std::path::Path;

#[tauri::command]
pub fn read_text(path: String) -> Result<String, String> {
    std::fs::read_to_string(&path).map_err(|e| format!("{path}: {e}"))
}

#[tauri::command]
pub fn write_text(path: String, content: String) -> Result<(), String> {
    if let Some(parent) = Path::new(&path).parent() {
        if !parent.as_os_str().is_empty() {
            std::fs::create_dir_all(parent).map_err(|e| e.to_string())?;
        }
    }
    std::fs::write(&path, content).map_err(|e| format!("{path}: {e}"))
}

#[derive(Serialize)]
pub struct Entry {
    pub name: String,
    pub path: String,
}

/// Lista arquivos .c, .h, de assembly (.s, .S, .asm) e Python (.py) de uma pasta (até 3 níveis), ignorando pastas ocultas.
#[tauri::command]
pub fn list_project(dir: String) -> Result<Vec<Entry>, String> {
    fn walk(dir: &Path, root: &Path, depth: u8, out: &mut Vec<Entry>) {
        let Ok(rd) = std::fs::read_dir(dir) else { return };
        let mut items: Vec<_> = rd.flatten().collect();
        items.sort_by_key(|e| e.file_name());
        for e in items {
            let p = e.path();
            let name = e.file_name().to_string_lossy().into_owned();
            if name.starts_with('.') || name == "node_modules" || name == "build" {
                continue;
            }
            if p.is_dir() {
                if depth < 3 {
                    walk(&p, root, depth + 1, out);
                }
            } else if matches!(p.extension().and_then(|x| x.to_str()), Some("c" | "h" | "s" | "S" | "asm" | "py")) {
                let rel = p.strip_prefix(root).unwrap_or(&p).to_string_lossy().replace('\\', "/");
                out.push(Entry { name: rel, path: p.to_string_lossy().into_owned() });
            }
        }
    }
    let root = Path::new(&dir);
    if !root.is_dir() {
        return Err(format!("{dir} não é uma pasta"));
    }
    let mut out = Vec::new();
    walk(root, root, 0, &mut out);
    Ok(out)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn lists_only_source_files_skipping_hidden_dirs() {
        let d = tempfile::tempdir().unwrap();
        let p = d.path();
        std::fs::write(p.join("main.c"), "").unwrap();
        std::fs::write(p.join("util.h"), "").unwrap();
        std::fs::write(p.join("notes.txt"), "").unwrap();
        std::fs::write(p.join("boot.s"), "").unwrap();
        std::fs::create_dir(p.join(".git")).unwrap();
        std::fs::write(p.join(".git/x.c"), "").unwrap();
        std::fs::create_dir(p.join("src")).unwrap();
        std::fs::write(p.join("src/lib.c"), "").unwrap();
        let names: Vec<String> = list_project(p.to_string_lossy().into_owned())
            .unwrap()
            .into_iter()
            .map(|e| e.name)
            .collect();
        assert_eq!(names, vec!["boot.s", "main.c", "src/lib.c", "util.h"]);
    }

    #[test]
    fn write_creates_parent_dirs_and_roundtrips() {
        let d = tempfile::tempdir().unwrap();
        let f = d.path().join("a/b/c.c").to_string_lossy().into_owned();
        write_text(f.clone(), "int x;".into()).unwrap();
        assert_eq!(read_text(f).unwrap(), "int x;");
    }

    #[test]
    fn list_project_rejects_non_directory() {
        assert!(list_project("/definitely/not/here".into()).is_err());
    }
}
