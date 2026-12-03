import { useSettings } from "@/store/settings";

/** Texto no idioma do app: useL()("português", "english"). */
export function useL(): (pt: string, en: string) => string {
  const lang = useSettings((s) => s.lang);
  return (pt, en) => (lang === "en" ? en : pt);
}
export const useLang = (): "pt" | "en" => useSettings((s) => (s.lang === "en" ? "en" : "pt"));
