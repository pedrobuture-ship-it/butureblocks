mod asm;
mod compile;
mod debugger;
mod exec;
mod files;
mod runner;
mod selftest;
mod sfx;
mod toolchain;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let builder = tauri::Builder::default().plugin(tauri_plugin_dialog::init()).plugin(tauri_plugin_opener::init());
    #[cfg(desktop)]
    let builder = builder
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init());
    builder
        .manage(runner::Sessions::default())
        .manage(toolchain::ToolchainCache::default())
        .manage(debugger::Gdb::default())
        .manage(sfx::Sfx::default())
        .invoke_handler(tauri::generate_handler![
            toolchain::toolchain_detect,
            toolchain::toolchain_hint,
            toolchain::toolchain_install,
            compile::compile,
            compile::check_syntax,
            asm::compile_asm,
            asm::check_asm,
            asm::emit_asm,
            sfx::play_wav,
            sfx::sfx_register,
            sfx::sfx_play,
            runner::run_program,
            runner::pty_open_bare,
            runner::gdbserver_start,
            runner::pty_write,
            runner::pty_resize,
            runner::pty_close,
            exec::run_captured,
            debugger::gdb_start,
            debugger::gdb_send,
            debugger::gdb_stop,
            files::read_text,
            files::write_text,
            files::list_project,
            selftest::selftest_dir,
            selftest::selftest_write,
            selftest::selftest_exists,
            selftest::selftest_exit,
        ])
        .run(tauri::generate_context!())
        .expect("erro ao iniciar o ButureBlocks");
}
