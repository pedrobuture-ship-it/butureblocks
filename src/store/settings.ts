import { create } from "zustand";
import type { Lang } from "@/lib/i18n";
import type { StyleId } from "@/format/style";

export type Mode = "light" | "dark" | "system";

export interface Settings {
  lang: Lang;
  mode: Mode;
  sound: boolean;
  fontSize: number;
  std: string;
  autosave: boolean;
  sidebar: boolean;
  formatStyle: StyleId;
  formatOnSave: boolean;
}

const KEY = "buture.settings.v2";

function defaults(): Settings {
  let lang: Lang = "pt";
  try {
    lang = navigator.language.toLowerCase().startsWith("pt") ? "pt" : "en";
  } catch {
    /* ignore */
  }
  // padrão do guia de design: modo claro
  return { lang, mode: "light", sound: false, fontSize: 15, std: "", autosave: true, sidebar: true, formatStyle: "buture", formatOnSave: false };
}

function load(): Settings {
  const base = defaults();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const saved = JSON.parse(raw) as Partial<Settings>;
      return { ...base, ...Object.fromEntries(Object.entries(saved).filter(([k]) => k in base)) };
    }
  } catch {
    /* storage indisponível */
  }
  return base;
}

interface SettingsStore extends Settings {
  /** modo efetivo depois de resolver "system" (não persistido) */
  resolved: "light" | "dark";
  set: (patch: Partial<Settings>) => void;
}

export const useSettings = create<SettingsStore>((set, get) => ({
  ...load(),
  resolved: "light",
  set: (patch) => {
    set(patch);
    const { set: _s, resolved: _r, ...rest } = get();
    void _s;
    void _r;
    try {
      localStorage.setItem(KEY, JSON.stringify(rest));
    } catch {
      /* ignore */
    }
  },
}));
