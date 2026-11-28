import { relaunch } from "@tauri-apps/plugin-process";
import { check } from "@tauri-apps/plugin-updater";
import { useApp } from "@/store/app";

/** Procura nova versão em segundo plano. Falhas (offline, sem release) são silenciosas. */
export async function checkForUpdate(): Promise<void> {
  try {
    const update = await check();
    if (!update) return;
    useApp.getState().set({
      update: {
        version: update.version,
        install: async () => {
          useApp.getState().set({ update: { version: update.version, install: async () => undefined, busy: true } });
          await update.downloadAndInstall();
          await relaunch();
        },
        busy: false,
      },
    });
  } catch {
    /* sem rede ou sem release publicada */
  }
}
