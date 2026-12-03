import { useSettings } from "@/store/settings";

/** As animações da Biblioteca (a única exceção à regra "sem animações"): ligadas na configuração e desligadas se o sistema pede menos movimento. */
export function useMotion(): boolean {
  const on = useSettings((s) => s.libraryAnim);
  let reduce = false;
  try {
    reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    /* sem matchMedia */
  }
  return on && !reduce;
}
