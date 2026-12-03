import { relaunch } from "@tauri-apps/plugin-process";
import { check, type Update } from "@tauri-apps/plugin-updater";
import { useApp } from "@/store/app";
import { useSettings } from "@/store/settings";

const SKIP_KEY = "buture.update.skip";
export const RELEASES_URL = "https://github.com/pedrobuture-ship-it/butureblocks/releases/latest";
/** de quanto em quanto tempo o app procura sozinho, com ele aberto */
export const CHECK_EVERY_MS = 6 * 60 * 60 * 1000;

/** A versão que o app está rodando. */
export const currentVersion = (): string => (typeof __APP_VERSION__ === "string" ? __APP_VERSION__ : "0.0.0");

/** As notas têm uma parte em português e outra em inglês, separadas por uma linha "---". */
export function pickNotes(body: string | undefined, lang: "pt" | "en"): string {
  const text = (body ?? "").replace(/\r\n/g, "\n").trim();
  const parts = text.split(/\n-{3,}\n/);
  const part = parts.length >= 2 ? (lang === "en" ? parts[1] : parts[0]) : text;
  return (part ?? "").trim();
}

/** Porcentagem do download (0 a 100), ou null se o tamanho total não é conhecido. */
export function percent(done: number, total: number | undefined): number | null {
  if (!total || total <= 0) return null;
  return Math.max(0, Math.min(100, Math.round((done / total) * 100)));
}

export const skippedVersion = (): string | null => {
  try {
    return localStorage.getItem(SKIP_KEY);
  } catch {
    return null;
  }
};

/** Uma versão pulada só deixa de avisar sozinha; a verificação manual sempre mostra. */
export const shouldNotify = (version: string, skipped: string | null, manual: boolean): boolean => manual || version !== skipped;

let pending: Update | null = null;

const dlg = (patch: Parameters<ReturnType<typeof useApp.getState>["set"]>[0]) => useApp.getState().set(patch);

/** Procura uma versão nova. Sozinho (manual = false) falhas são silenciosas; no menu mostra o resultado. */
export async function checkForUpdate(manual = false): Promise<void> {
  if (manual) dlg({ updateDlg: { status: "checking", progress: null } });
  try {
    const update = await check();
    if (!update) {
      pending = null;
      dlg({ update: null });
      if (manual) dlg({ updateDlg: { status: "none", progress: null } });
      return;
    }
    pending = update;
    if (!shouldNotify(update.version, skippedVersion(), manual)) return;
    dlg({ update: { version: update.version, notes: pickNotes(update.body, useSettings.getState().lang) } });
    if (manual) dlg({ updateDlg: { status: "found", progress: null } });
  } catch (e) {
    if (manual) dlg({ updateDlg: { status: "error", progress: null, error: String(e) } });
  }
}

export function openUpdateDialog(): void {
  dlg({ updateDlg: { status: "found", progress: null } });
}

export function closeUpdateDialog(): void {
  if (useApp.getState().updateDlg?.status === "installing") return;
  dlg({ updateDlg: null });
}

/** "Pular esta versão": some o botão e não avisa de novo até sair uma versão mais nova. */
export function skipUpdate(): void {
  const v = useApp.getState().update?.version;
  if (v) {
    try {
      localStorage.setItem(SKIP_KEY, v);
    } catch {
      /* sem armazenamento */
    }
  }
  dlg({ update: null, updateDlg: null });
}

/** Baixa e instala a versão encontrada, salvando o trabalho antes, e reinicia o app. */
export async function installUpdate(): Promise<void> {
  const update = pending;
  if (!update) return;
  const { prepareForRestart } = await import("@/store/actions");
  if (!(await prepareForRestart())) return;
  dlg({ updateDlg: { status: "installing", progress: 0 } });
  try {
    let done = 0;
    let total: number | undefined;
    await update.downloadAndInstall((ev) => {
      if (ev.event === "Started") total = ev.data.contentLength;
      else if (ev.event === "Progress") done += ev.data.chunkLength;
      else if (ev.event === "Finished") done = total ?? done;
      dlg({ updateDlg: { status: "installing", progress: percent(done, total) } });
    });
    await relaunch();
  } catch (e) {
    dlg({ updateDlg: { status: "error", progress: null, error: String(e) } });
  }
}

let timer: ReturnType<typeof setInterval> | undefined;

/** Primeira verificação 6 s depois de abrir e depois a cada 6 horas, se a opção estiver ligada. */
export function scheduleUpdateChecks(): void {
  const run = () => {
    if (useSettings.getState().autoUpdate) void checkForUpdate(false);
  };
  setTimeout(run, 6000);
  clearInterval(timer);
  timer = setInterval(run, CHECK_EVERY_MS);
}
