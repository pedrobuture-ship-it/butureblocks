import { create } from "zustand";
import type { Lang } from "@/lib/i18n";
import type { StyleId } from "@/format/style";

export type Mode = "light" | "dark" | "system";

export interface Settings {
  lang: Lang;
  mode: Mode;
  sound: boolean;
  /** volume dos efeitos, de 0 a 100 */
  volume: number;
  /** sons suaves de interface: trocar de aba, clicar, abrir menus */
  uiSounds: boolean;
  /** sons de teclado ao digitar */
  keySounds: boolean;
  keyStyle: KeyStyle;
  fontSize: number;
  std: string;
  autosave: boolean;
  sidebar: boolean;
  formatStyle: StyleId;
  formatOnSave: boolean;
  /** troca o vidro translúcido por cores sólidas (como "Reduzir transparência" do macOS) */
  reduceTransparency: boolean;
  /** larguras e alturas dos painéis, em px */
  sidebarW: number;
  bottomH: number;
  inspectorW: number;
  inspector: boolean;
  bottomOpen: boolean;
  /** painel de baixo ocupando quase toda a janela (duplo clique na alça ou nas abas) */
  bottomMax: boolean;
  /** tamanho da letra do terminal em tela cheia (Ctrl + e Ctrl -) */
  termFont: number;
  /** "modo livre": todos os módulos das trilhas abertos */
  freeMode: boolean;
  /** meta diária de XP (10, 20 ou 40) */
  dailyGoal: number;
  /** mensagens da coruja nas trilhas */
  owlTips: boolean;
  /** abre o terminal em tela cheia ao executar um programa */
  fullOnRun: boolean;
  /** a tela cheia do terminal também põe a janela em tela cheia do sistema */
  nativeFull: boolean;
  /** "buture" (F9, F5…) ou "xcode" (Ctrl+R, Ctrl+B, F6/F7/F8…) */
  keyScheme: KeyScheme;
  minimap: boolean;
  showWelcome: boolean;
  /** já passou pela tela de primeiros passos (aparência, sons e contato) */
  onboarded: boolean;
  /** procura atualizações sozinho (ao abrir e a cada 6 horas) */
  autoUpdate: boolean;
  /** animações dentro da Biblioteca (o resto do app não tem animações) */
  libraryAnim: boolean;
}

export type KeyScheme = "buture" | "xcode";
export type KeyStyle = "soft" | "clicky" | "wood";

const KEY = "buture.settings.v2";

function defaults(): Settings {
  let lang: Lang = "pt";
  try {
    lang = navigator.language.toLowerCase().startsWith("pt") ? "pt" : "en";
  } catch {
    /* ignore */
  }
  // padrão do guia de design: modo claro
  let reduce = false;
  try {
    reduce = window.matchMedia("(prefers-reduced-transparency: reduce)").matches;
  } catch {
    /* sem matchMedia */
  }
  return {
    lang, mode: "light", sound: false, volume: 60, uiSounds: true, keySounds: false, keyStyle: "soft", fontSize: 14, std: "", autosave: true, sidebar: true, formatStyle: "buture", formatOnSave: false,
    reduceTransparency: reduce, sidebarW: 264, bottomH: 300, inspectorW: 260, inspector: false, bottomOpen: true, bottomMax: false, termFont: 16, freeMode: false, dailyGoal: 20, owlTips: true, fullOnRun: false, nativeFull: false,
    keyScheme: "buture", minimap: true, showWelcome: true, onboarded: false, autoUpdate: true, libraryAnim: true,
  };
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
