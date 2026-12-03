import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronLeft, CircleHelp, Code2, Library as LibraryIcon, Sparkles, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Inline, Markdown } from "@/learn/Markdown";
import { moduleStars } from "@/learn/game";
import { useGame } from "@/learn/Gamify";
import { QuizView } from "@/learn/LearnPane";
import { loc } from "@/learn/localize";
import { PY_META } from "@/learn/py/h";
import type { Item } from "@/learn/types";
import { useT } from "@/lib/i18n";
import { completeItem, openItem } from "@/store/actions";
import { useApp } from "@/store/app";
import { useProgress } from "@/store/progress";
import { useSettings } from "@/store/settings";
import { BookCover } from "./BookCover";
import { ALL_TERMS, BOOKS, collectedTerms } from "./books";
import { TERMS } from "./h";
import { useMotion } from "./motion";
import { useLibrary } from "./state";
import type { Book } from "./types";
import "./library.css";

const kindIcon = (k: Item["kind"]) => (k === "quiz" ? CircleHelp : k === "program" || k === "lab" ? Code2 : BookOpen);

/** Quanto do livro já foi concluído (0 a 1) e as estrelas. */
function useBookStats(book: Book) {
  const game = useProgress((s) => s.game);
  return useMemo(() => {
    const items = (book.track?.modules ?? []).flatMap((m) => m.items);
    const done = new Set(game.completed);
    const frac = items.length ? items.filter((i) => done.has(i.id)).length / items.length : 0;
    const stars = (book.track?.modules ?? []).reduce((s, m) => ({ got: s.got + moduleStars(m, game).got, max: s.max + moduleStars(m, game).max }), { got: 0, max: 0 });
    return { frac, stars, total: items.length };
  }, [book, game]);
}

function Shelf({ anim }: { anim: boolean }) {
  const t = useT();
  const lang = useSettings((s) => s.lang);
  const lib = useLibrary();
  const [busy, setBusy] = useState<{ id: string; kind: "opening" | "shake" } | null>(null);
  const click = (b: Book) => {
    if (busy) return;
    if (b.status === "soon") {
      setBusy({ id: b.id, kind: "shake" });
      useApp.getState().toast(t("lib.soon"));
      setTimeout(() => setBusy(null), anim ? 320 : 0);
      return;
    }
    if (!anim) return lib.openBook(b.id);
    setBusy({ id: b.id, kind: "opening" });
    setTimeout(() => {
      setBusy(null);
      lib.openBook(b.id);
    }, 460);
  };
  return (
    <div className="shelf">
      {BOOKS.map((b, i) => (
        <ShelfBook key={b.id} book={b} lang={lang} delay={i * 40} state={busy?.id === b.id ? busy.kind : "idle"} onOpen={() => click(b)} />
      ))}
    </div>
  );
}

function ShelfBook({ book, lang, state, onOpen, delay }: { book: Book; lang: "pt" | "en"; state: "idle" | "opening" | "shake"; onOpen: () => void; delay: number }) {
  const s = useBookStats(book);
  return (
    <div className="slot" style={{ animationDelay: `${delay}ms` }}>
      <BookCover book={book} lang={lang} frac={s.frac} stars={s.stars} onOpen={onOpen} state={state} />
    </div>
  );
}

function Reader({ book }: { book: Book }) {
  const t = useT();
  const lang = useSettings((s) => s.lang);
  const lib = useLibrary();
  const g = useGame();
  const completed = useProgress((s) => s.completed);
  const track = book.track;
  const pages = useMemo(() => (track?.modules ?? []).flatMap((m, ci) => m.items.map((item) => ({ item, ci }))), [track]);
  const done = useMemo(() => new Set(completed), [completed]);
  const idx = Math.max(0, pages.findIndex((p) => p.item.id === lib.pageId));
  const cur = pages[idx];
  const [dir, setDir] = useState<"next" | "prev">("next");

  // sem marcador: começa na primeira página que falta
  useEffect(() => {
    if (!lib.pageId && pages.length) {
      const first = pages.find((p) => !done.has(p.item.id)) ?? pages[0];
      if (first) lib.goPage(first.item.id);
    }
    // só ao abrir o livro
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [book.id]);

  const go = (to: number) => {
    const p = pages[to];
    if (!p) return;
    setDir(to >= idx ? "next" : "prev");
    lib.goPage(p.item.id);
  };

  // carimbo quando um capítulo termina agora (e não ao abrir um que já estava pronto)
  const [stamp, setStamp] = useState<string | null>(null);
  const prev = useRef<Record<number, boolean>>({});
  useEffect(() => {
    (track?.modules ?? []).forEach((m, i) => {
      const full = m.items.every((it) => done.has(it.id));
      if (prev.current[i] === false && full) {
        const title = loc({ id: m.id, kind: "lesson", title: m.title, xp: 0, body: "" }, lang).title;
        setStamp(`${t("lib.chapterDone")} · ${chapterTitle(book, i, lang) || title}`);
        setTimeout(() => setStamp(null), 1900);
      }
      prev.current[i] = full;
    });
  }, [done, track, book, lang, t]);

  // "+XP" que sobe
  const [fly, setFly] = useState<{ n: number; k: number } | null>(null);
  const lastXp = useRef(g.xp);
  useEffect(() => {
    if (g.xp > lastXp.current) {
      setFly({ n: g.xp - lastXp.current, k: Date.now() });
      setTimeout(() => setFly(null), 950);
    }
    lastXp.current = g.xp;
  }, [g.xp]);

  if (!track || !cur) return null;
  const item = loc(cur.item, lang);
  const last = idx === pages.length - 1;
  const next = () => {
    if (item.kind === "lesson" && !done.has(item.id)) completeItem(item.id);
    if (last) lib.toShelf();
    else go(idx + 1);
  };
  const terms = TERMS[item.id] ?? [];
  return (
    <div className="reader">
      <nav className="toc" aria-label={t("lib.contents")}>
        {track.modules.map((m, ci) => {
          const full = m.items.every((i) => done.has(i.id));
          return (
            <div key={m.id} className={`tchap ${cur.ci === ci ? "on" : ""}`}>
              <div className="tch">
                <span className={`tnum ${full ? "ok" : ""}`}>{full ? <Check size={12} /> : ci + 1}</span>
                {chapterTitle(book, ci, lang)}
              </div>
              {m.items.map((it) => {
                const Ico = kindIcon(it.kind);
                const i = pages.findIndex((p) => p.item.id === it.id);
                return (
                  <button key={it.id} className={`tpage ${it.id === item.id ? "cur" : ""} ${done.has(it.id) ? "done" : ""}`} onClick={() => go(i)}>
                    {done.has(it.id) ? <Check size={12} /> : <Ico size={12} />}
                    <span>{loc(it, lang).title}</span>
                  </button>
                );
              })}
            </div>
          );
        })}
      </nav>
      <div className="pagewrap">
        <div className="pmeta">
          <span>
            {t("lib.pageOf", { a: idx + 1, b: pages.length })} · {chapterTitle(book, cur.ci, lang)}
          </span>
          <span className="chip">+{item.xp} XP</span>
          {done.has(item.id) && (
            <span className="ok">
              <Check size={13} /> {t("learn.done")}
            </span>
          )}
        </div>
        <article key={item.id} className={`page turn-${dir}`}>
          <h2>{item.title}</h2>
          {item.kind === "lesson" && (
            <>
              <Markdown source={item.body} />
              {terms.length > 0 && (
                <div className="newterms">
                  <Sparkles size={14} /> {t("lib.newTerms")}:{" "}
                  {terms.map((tm) => (
                    <span key={tm.id} className={`termchip ${done.has(item.id) ? "got" : ""}`}>
                      {tm.term[lang === "en" ? 1 : 0]}
                    </span>
                  ))}
                </div>
              )}
            </>
          )}
          {item.kind === "quiz" && <QuizView key={item.id} quiz={item} />}
          {(item.kind === "program" || item.kind === "lab") && (
            <div className="activity">
              <span className="tag">
                <Code2 size={13} /> {t("lib.activity")} · Python
              </span>
              <p className="brief">
                <Inline text={item.brief} />
              </p>
              <button
                className="btn primary"
                onClick={() => {
                  lib.hide();
                  openItem(item.id);
                }}
              >
                <Code2 size={15} /> {done.has(item.id) ? t("lib.openAgain") : t("lib.doInEditor")}
              </button>
              <p className="dim small">{t("lib.activityHint")}</p>
            </div>
          )}
        </article>
        <div className="pnav">
          <button className="btn" disabled={idx === 0} onClick={() => go(idx - 1)}>
            <ArrowLeft size={15} /> {t("lib.prev")}
          </button>
          <button className="btn primary" onClick={next}>
            {last ? t("lib.finish") : t("lib.next")} <ArrowRight size={15} />
          </button>
        </div>
        {fly && (
          <span key={fly.k} className="xpfly">
            +{fly.n} XP
          </span>
        )}
        {stamp && <div className="stamp">{stamp} ✓</div>}
      </div>
    </div>
  );
}

const chapterTitle = (book: Book, ci: number, lang: "pt" | "en"): string => {
  const m = book.track?.modules[ci];
  if (!m) return "";
  return lang === "en" ? (CHAP_EN.get(m.id) ?? m.title) : m.title;
};
const CHAP_EN = {
  get(id: string): string | undefined {
    for (const meta of Object.values(PY_META)) if (meta.modules[id]) return meta.modules[id];
    return undefined;
  },
};

function Glossary({ anim }: { anim: boolean }) {
  const t = useT();
  const lang = useSettings((s) => s.lang);
  const completed = useProgress((s) => s.completed);
  const got = useMemo(() => new Set(collectedTerms(completed)), [completed]);
  const l = lang === "en" ? 1 : 0;
  return (
    <div className="glossary">
      <p className="dim">{t("lib.glossaryIntro", { a: got.size, b: ALL_TERMS.length })}</p>
      <div className="cards">
        {ALL_TERMS.map((tm, i) =>
          got.has(tm.id) ? (
            <div key={tm.id} className={`tcard ${anim ? "flip" : ""}`} style={{ animationDelay: `${Math.min(i, 20) * 25}ms` }}>
              <b>{tm.term[l]}</b>
              <span>{tm.def[l]}</span>
            </div>
          ) : (
            <div key={tm.id} className="tcard locked">
              <b>???</b>
              <span>{t("lib.termLocked")}</span>
            </div>
          ),
        )}
      </div>
    </div>
  );
}

export function Library() {
  const t = useT();
  const lang = useSettings((s) => s.lang);
  const lib = useLibrary();
  const g = useGame();
  const anim = useMotion();
  const completed = useProgress((s) => s.completed);
  const book = BOOKS.find((b) => b.id === lib.bookId);
  const terms = collectedTerms(completed).length;

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      if (lib.view === "shelf") lib.hide();
      else lib.toShelf();
    };
    window.addEventListener("keydown", k, true);
    return () => window.removeEventListener("keydown", k, true);
  }, [lib]);

  useEffect(() => {
    if (lib.view !== "reader") return;
    const k = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable)) return;
      if (e.key === "ArrowRight") document.querySelector<HTMLButtonElement>(".pnav .primary")?.click();
      else if (e.key === "ArrowLeft") document.querySelector<HTMLButtonElement>(".pnav .btn:not(.primary)")?.click();
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [lib.view]);

  return (
    <div className="lib-back" data-anim={anim ? "on" : "off"} onMouseDown={lib.hide}>
      <div className="library panel" role="dialog" aria-label={t("lib.title")} onMouseDown={(e) => e.stopPropagation()}>
        <header className="libhead">
          {lib.view !== "shelf" && (
            <button className="btn small" onClick={lib.toShelf}>
              <ChevronLeft size={14} /> {t("lib.shelf")}
            </button>
          )}
          <h2>
            <LibraryIcon size={18} /> {lib.view === "reader" && book ? book.title[lang === "en" ? 1 : 0] : lib.view === "glossary" ? t("lib.glossary") : t("lib.title")}
          </h2>
          <span className="grow" />
          <span className="chip" title={t("game.level", { n: g.lv.level })}>
            {t("game.level", { n: g.lv.level })} · {g.lv.into}/{g.lv.need} XP
          </span>
          <button className={`btn small ${lib.view === "glossary" ? "on" : ""}`} onClick={lib.toGlossary}>
            <Sparkles size={14} /> {t("lib.glossary")} · {terms}/{ALL_TERMS.length}
          </button>
          <button className="tclose" onClick={lib.hide} aria-label={t("learn.close")}>
            <X size={16} />
          </button>
        </header>
        <div className="libbody">
          {lib.view === "shelf" && <Shelf anim={anim} />}
          {lib.view === "reader" && book && <Reader key={book.id} book={book} />}
          {lib.view === "glossary" && <Glossary anim={anim} />}
        </div>
      </div>
    </div>
  );
}
