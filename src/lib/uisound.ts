// Som para cada clique, por delegação de eventos: um único ouvinte em vez de um som em cada botão.
import { useSettings } from "@/store/settings";
import { keyKind, prewarmKeys, sound } from "./sound";

type Kind = "click" | "select" | "open" | "close" | "none";

/** Qual som um clique em `target` deve fazer. Abas, esquema e controles que já tocam por conta própria ficam de fora. */
export function kindFor(target: Element | null): Kind {
  if (!target) return "none";
  // já têm som próprio (troca de aba, abrir/fechar aba, esquema C/ASM, campos de texto e deslizantes)
  if (target.closest(".tabbar, .scheme .dropdown, input[type='range'], input[type='checkbox'], input[type='text'], textarea, .cm-editor, .xterm, .quick input")) return "none";
  if (target.closest(".modal-head .tclose, .confirm-btns .btn, .onb-foot")) return "close";
  if (target.closest(".menu > button, .scheme > button, summary")) return "open";
  if (target.closest(".navstrip button, .item, .learn-item, .hit, .bpitem, .quick li, .themecard, .fmtpick button, .settabs button, .btabs button")) return "select";
  if (target.closest("button, [role='button'], select")) return "click";
  return "none";
}

/** Liga o ouvinte global. Devolve a função que desliga. */
export function startUiSounds(): () => void {
  const onClick = (e: MouseEvent) => {
    const k = kindFor(e.target instanceof Element ? e.target : null);
    if (k === "click") sound.click();
    else if (k === "select") sound.select();
    else if (k === "open") sound.open();
    else if (k === "close") sound.close();
  };
  const onChange = (e: Event) => {
    const t = e.target;
    if (t instanceof HTMLInputElement && t.type === "checkbox") sound.toggle(t.checked);
  };
  // teclas: só no editor, no terminal e nos campos de texto; checagem barata antes de qualquer trabalho
  const onKey = (e: KeyboardEvent) => {
    const st = useSettings.getState();
    if (!st.sound || !st.keySounds) return;
    const kind = keyKind(e);
    if (!kind) return;
    const t = e.target;
    if (t instanceof Element && t.closest(".cm-content, .xterm, .quick input, .navsearch input, .navfilter input")) sound.key(kind);
  };
  // deixa o estilo escolhido pronto assim que a opção liga (ou o estilo muda)
  let seen = "";
  const unsub = useSettings.subscribe((st) => {
    const want = st.sound && st.keySounds ? st.keyStyle : "";
    if (want && want !== seen) void prewarmKeys(st.keyStyle);
    seen = want;
  });
  document.addEventListener("keydown", onKey, true);
  document.addEventListener("click", onClick, true);
  document.addEventListener("change", onChange, true);
  return () => {
    unsub();
    document.removeEventListener("keydown", onKey, true);
    document.removeEventListener("click", onClick, true);
    document.removeEventListener("change", onChange, true);
  };
}
