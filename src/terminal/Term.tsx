import type { Terminal } from "@xterm/xterm";
import "@xterm/xterm/css/xterm.css";
import { useEffect, useRef } from "react";
import { api } from "@/lib/api";
import { useT } from "@/lib/i18n";
import { sendTerminalInput } from "@/store/actions";
import { useApp } from "@/store/app";
import { useSettings } from "@/store/settings";
import { setTermCtl } from "./controller";

function cssVar(name: string, fallback: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

function termTheme() {
  const dark = document.documentElement.dataset.theme === "dark";
  return {
    background: cssVar("--surface", "#ffffff"),
    foreground: cssVar("--ink", "#231f20"),
    cursor: cssVar("--accent", "#0a4ca8"),
    cursorAccent: cssVar("--surface", "#ffffff"),
    selectionBackground: `${cssVar("--accent", "#0a4ca8")}${dark ? "55" : "40"}`,
    black: dark ? "#1d232c" : "#231f20",
    red: cssVar("--red", "#c42b1c"),
    green: cssVar("--green", "#2f7a3c"),
    yellow: cssVar("--yellow", "#8a5a00"),
    blue: cssVar("--teal", "#0f7480"),
    magenta: cssVar("--purple", "#8a49a8"),
    cyan: cssVar("--teal", "#0f7480"),
    white: dark ? "#c8d3e3" : "#565f6b",
    brightBlack: cssVar("--ink-faint", "#565f6b"),
  };
}

export function Term() {
  const host = useRef<HTMLDivElement>(null);
  const termRef = useRef<Terminal | null>(null);
  const t = useT();
  const resolved = useSettings((s) => s.resolved);
  const mode = useApp((s) => s.mode);
  const fontSize = useSettings((s) => s.fontSize);
  const termFull = useApp((s) => s.termFull);
  const termFont = useSettings((s) => s.termFont);
  const hint = t("term.hint");
  const used = useApp((s) => s.running || s.profile != null || s.debug.status !== "off");

  useEffect(() => {
    if (!host.current) return;
    let disposed = false;
    let teardown: (() => void) | undefined;
    // xterm é pesado: carrega depois que o editor já está na tela
    void Promise.all([import("@xterm/xterm"), import("@xterm/addon-fit")]).then(([{ Terminal }, { FitAddon }]) => {
      if (disposed || !host.current) return;
      const term = new Terminal({
        fontFamily: cssVar("--font-mono", "monospace"),
        fontSize: 14,
        cursorBlink: false,
        convertEol: false,
        scrollback: 5000,
        theme: termTheme(),
      });
      const fit = new FitAddon();
      term.loadAddon(fit);
      term.open(host.current);
      termRef.current = term;

      const doFit = () => {
        const el = host.current;
        if (!el || el.clientWidth < 20 || el.clientHeight < 20) return;
        try {
          fit.fit();
          const id = useApp.getState().sessionId;
          if (id != null) void api.ptyResize(id, term.cols, term.rows).catch(() => undefined);
        } catch {
          /* ainda sem layout */
        }
      };
      let fitRaf = 0;
      const ro = new ResizeObserver(() => {
        if (fitRaf) return;
        fitRaf = requestAnimationFrame(() => {
          fitRaf = 0;
          doFit();
        });
      });
      ro.observe(host.current);
      doFit();

      term.onData((d) => void sendTerminalInput(d));
      setTermCtl({
        size: () => {
          doFit();
          return { cols: term.cols || 100, rows: term.rows || 24 };
        },
        reset: () => term.reset(),
        write: (s) => term.write(s),
        focus: () => term.focus(),
        text: () => {
          const b = term.buffer.active;
          const out: string[] = [];
          for (let i = 0; i < b.length; i++) out.push(b.getLine(i)?.translateToString(true) ?? "");
          return out.join("\n");
        },
      });
      teardown = () => {
        setTermCtl(null);
        ro.disconnect();
        cancelAnimationFrame(fitRaf);
        term.dispose();
        termRef.current = null;
      };
    });
    return () => {
      disposed = true;
      teardown?.();
    };
  }, []);

  useEffect(() => {
    const term = termRef.current;
    if (!term) return;
    term.options.theme = termTheme();
  }, [resolved, mode]);

  useEffect(() => {
    const term = termRef.current;
    if (term) term.options.fontSize = termFull ? termFont : Math.max(11, fontSize - 1);
  }, [fontSize, termFull, termFont]);

  // em tela cheia, Ctrl + e Ctrl - mudam só a letra do terminal
  useEffect(() => {
    if (!termFull) return;
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const up = e.key === "+" || e.key === "=";
      const down = e.key === "-" || e.key === "_";
      if (!up && !down) return;
      e.preventDefault();
      e.stopPropagation();
      const cur = useSettings.getState().termFont;
      useSettings.getState().set({ termFont: Math.max(10, Math.min(40, cur + (up ? 2 : -2))) });
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [termFull]);

  return (
    <div className="term-wrap">
      <div ref={host} className="term-host" />
      {!used && <div className="term-hint">{hint}</div>}
    </div>
  );
}
