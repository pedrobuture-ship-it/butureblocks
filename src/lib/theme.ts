import { useSettings } from "@/store/settings";

/** Aplica claro/escuro ao <html> e acompanha o sistema quando o modo é "system". */
export function applyTheme(): void {
  const { mode, reduceTransparency } = useSettings.getState();
  document.documentElement.dataset.solid = reduceTransparency ? "1" : "0";
  let dark = mode === "dark";
  if (mode === "system") {
    try {
      dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    } catch {
      dark = false;
    }
  }
  const resolved = dark ? "dark" : "light";
  document.documentElement.dataset.theme = resolved;
  if (useSettings.getState().resolved !== resolved) useSettings.setState({ resolved });
}
