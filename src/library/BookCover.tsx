import { Layers, Lock, Network, Server, ShieldCheck, Sigma, Wrench, type LucideIcon } from "lucide-react";
import type { CSSProperties } from "react";
import type { Book } from "./types";

const ICONS: Record<Book["icon"], LucideIcon> = { server: Server, layers: Layers, network: Network, wrench: Wrench, logic: Sigma, shield: ShieldCheck };

/** Anel de progresso (0 a 1) em volta de um número. */
export function Ring({ frac, size = 46 }: { frac: number; size?: number }) {
  const r = size / 2 - 4;
  const c = 2 * Math.PI * r;
  return (
    <svg className="ring" width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
      <circle cx={size / 2} cy={size / 2} r={r} className="ring-bg" />
      <circle cx={size / 2} cy={size / 2} r={r} className="ring-fg" strokeDasharray={`${c * frac} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      <text x="50%" y="50%" dy="0.35em" textAnchor="middle" className="ring-t">
        {Math.round(frac * 100)}%
      </text>
    </svg>
  );
}

/** A capa de qualquer livro, desenhada a partir do registro: um livro novo ganha capa, lombada e animações sem código novo. */
export function BookCover({
  book, lang, frac, stars, onOpen, state,
}: {
  book: Book;
  lang: "pt" | "en";
  frac: number;
  stars: { got: number; max: number };
  onOpen: () => void;
  /** "opening" gira a capa; "shake" balança (livro em breve) */
  state: "idle" | "opening" | "shake";
}) {
  const Icon = ICONS[book.icon];
  const l = lang === "en" ? 1 : 0;
  const soon = book.status === "soon";
  const style = { "--book-color": book.color, "--book-accent": book.accent } as CSSProperties;
  return (
    <button className={`book ${soon ? "soon" : ""} ${state !== "idle" ? state : ""}`} style={style} onClick={onOpen} aria-label={book.title[l]}>
      <span className="spine" />
      <span className="face">
        <span className="bicon">
          <Icon size={34} strokeWidth={1.6} />
        </span>
        <span className="btitle">{book.title[l]}</span>
        <span className="bsub">{book.subtitle[l]}</span>
        <span className="bblurb">{book.blurb[l]}</span>
        {soon ? (
          <span className="bsoon">
            <Lock size={12} /> {lang === "en" ? "Coming soon" : "Em breve"}
          </span>
        ) : (
          <span className="bfoot">
            <Ring frac={frac} />
            <span className="bstars">
              ★ {stars.got}/{stars.max}
            </span>
          </span>
        )}
      </span>
      {frac >= 1 && !soon && <span className="seal">★</span>}
    </button>
  );
}
