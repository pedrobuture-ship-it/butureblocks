import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useT } from "@/lib/i18n";
import { useApp } from "@/store/app";
import { useSettings } from "@/store/settings";
import { endTour, goStep } from "./tour";
import { STEPS, textOf } from "./steps";

const CARD_W = 360;
const PAD = 6;
const GAP = 14;

/** `código` entre crases vira <code>. */
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split("`").map((part, i) => (i % 2 ? <code key={i}>{part}</code> : <span key={i}>{part}</span>))}
    </>
  );
}

/** Onde o cartão fica em relação ao alvo; se a posição pedida não couber, cai para dentro do alvo. */
export function cardStyle(rect: DOMRect | null, place: string, vw: number, vh: number): CSSProperties {
  if (!rect || place === "center") return { left: "50%", top: "50%", transform: "translate(-50%, -50%)" };
  const clampX = (x: number) => Math.max(12, Math.min(x, vw - CARD_W - 12));
  const r = { left: rect.left - PAD, right: rect.right + PAD, top: rect.top - PAD, bottom: rect.bottom + PAD };
  const midX = (r.left + r.right) / 2 - CARD_W / 2;
  if (place === "bottom" && vh - r.bottom > 200) return { left: clampX(midX), top: r.bottom + GAP };
  if (place === "top" && r.top > 220) return { left: clampX(midX), bottom: vh - r.top + GAP };
  if (place === "right" && vw - r.right > CARD_W + GAP + 12) return { left: r.right + GAP, top: Math.max(12, Math.min(r.top, vh - 260)) };
  if (place === "left" && r.left > CARD_W + GAP + 12) return { left: r.left - GAP - CARD_W, top: Math.max(12, Math.min(r.top, vh - 260)) };
  // não coube: o cartão fica dentro da área destacada, no canto superior direito
  return { left: clampX(r.right - CARD_W - 16), top: Math.max(12, Math.min(r.top + 16, vh - 260)) };
}

const holeStyle = (r: DOMRect): CSSProperties => ({ left: r.left - PAD, top: r.top - PAD, width: r.width + PAD * 2, height: r.height + PAD * 2 });

export function Tour() {
  const t = useT();
  const tour = useApp((s) => s.tour);
  const mode = useApp((s) => s.mode);
  const lang = useSettings((s) => s.lang);
  // enquanto prepara o próximo passo, continua mostrando o anterior por inteiro; troca tudo de uma vez quando pronto
  const [shown, setShown] = useState(0);
  if (!tour && shown !== 0) setShown(0);
  else if (tour && !tour.busy && shown !== tour.step) setShown(tour.step);
  const idx = tour ? shown : 0;
  const step = tour ? STEPS[idx] : undefined;
  const key = tour ? `${idx}:${tour.busy ? 1 : 0}` : "";
  const [found, setFound] = useState<{ key: string; rect: DOMRect } | null>(null);
  const [, setSize] = useState(0);
  const nextRef = useRef<HTMLButtonElement>(null);

  // acha o alvo do passo (espera aparecer, por exemplo um painel que acabou de abrir) e acompanha mudanças de tamanho
  useEffect(() => {
    if (!step?.target || !tour || tour.busy) return;
    let el: Element | null = null;
    let tries = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let ro: ResizeObserver | null = null;
    const measure = () => {
      if (el) setFound({ key, rect: el.getBoundingClientRect() });
    };
    const find = () => {
      el = document.querySelector(step.target as string);
      if (el) {
        el.scrollIntoView?.({ block: "nearest", inline: "nearest" });
        measure();
        ro = new ResizeObserver(measure);
        ro.observe(el);
      } else if (++tries < 40) timer = setTimeout(find, 50);
    };
    timer = setTimeout(find, 0);
    const onWin = () => {
      setSize((n) => n + 1);
      measure();
    };
    window.addEventListener("resize", onWin);
    return () => {
      if (timer) clearTimeout(timer);
      ro?.disconnect();
      window.removeEventListener("resize", onWin);
    };
  }, [key, step, tour]);

  // teclado: só o tour responde enquanto está aberto (lê o estado na hora, sem prender uma versão velha)
  const active = !!tour;
  useEffect(() => {
    if (!active) return;
    const advance = async () => {
      const cur = useApp.getState().tour;
      if (!cur) return;
      if (cur.step === STEPS.length - 1) await endTour();
      else await goStep(cur.step + 1);
    };
    const onKey = (e: KeyboardEvent) => {
      e.stopPropagation();
      if (e.key === "Escape") {
        e.preventDefault();
        void endTour();
      } else if (e.key === "Enter" || e.key === "ArrowRight") {
        e.preventDefault();
        if (!useApp.getState().tour?.busy) void advance();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (!useApp.getState().tour?.busy) void goStep((useApp.getState().tour?.step ?? 0) - 1);
      } else if (e.key !== "Tab") e.preventDefault();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [active]);

  useEffect(() => {
    if (tour) nextRef.current?.focus();
  }, [tour]);

  // enquanto o passo prepara o exemplo, destaque e cartão ficam onde estavam (sem piscar nem trocar o texto)
  const rect = found && step?.target ? found.rect : null;
  const style = useMemo(() => cardStyle(rect, step?.place ?? "center", window.innerWidth, window.innerHeight), [rect, step]);

  if (!tour || !step) return null;
  const last = idx === STEPS.length - 1;
  const advance = async () => {
    if (last) await endTour();
    else await goStep(tour.step + 1);
  };
  return (
    <div className="tour" role="dialog" aria-modal="true" aria-label={t("help.tour")}>
      {rect ? (
        <div className="tour-hole" style={holeStyle(rect)} />
      ) : (
        <div className="tour-dim" />
      )}
      <div className="tour-card" style={{ width: CARD_W, ...style }}>
        <div className="tour-count">{t("tour.step", { n: idx + 1, total: STEPS.length })}</div>
        <h3>{step.title[lang]}</h3>
        <p><Rich text={textOf(step, mode, lang)} /></p>
        <div className="tour-foot">
          <button className="btn small" onClick={() => void endTour()}>
            {last ? t("tour.close") : t("tour.skip")}
          </button>
          <span className="spacer" />
          <button className="btn small" disabled={tour.step === 0} onClick={() => !tour.busy && void goStep(tour.step - 1)}>
            {t("tour.back")}
          </button>
          <button ref={nextRef} className="btn small primary" onClick={() => !tour.busy && void advance()}>
            {last ? t("tour.finish") : t("tour.next")}
          </button>
        </div>
      </div>
    </div>
  );
}
