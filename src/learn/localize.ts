import type { Lang } from "@/lib/i18n";
import en from "./en.json";
import { PY_EN, PY_META, translatePyComments } from "./py/h";
import "./py/tracks";
import "@/library/books";
import "@/circ/content/tracks";
import "@/sql/content/tracks";
import type { Item, Module, Track } from "./types";

/** Tradução em inglês das trilhas. As trilhas são escritas em português; o inglês é uma camada por cima, por id. */
interface QTr {
  q: string;
  explain: string;
  options?: string[];
  items?: string[];
}
interface ItemTr {
  title: string;
  body?: string;
  brief?: string;
  hint?: string;
  c?: string[];
  qs?: QTr[];
  asks?: string[];
  checks?: string[];
  starter?: string;
}
interface MetaTr {
  title: string;
  blurb: string;
  modules: Record<string, string>;
}
const ITEMS_EN = { ...(en.items as Record<string, ItemTr>), ...PY_EN };
const META_EN = { ...(en.meta as Record<string, MetaTr>), ...PY_META };

const COMMENT = /(?:^|\s)(?:\/\/|#)\s?(.*)$/;
const SKIP = /^\s*#\s*(include|define|if|endif|pragma)/;

/** Troca, na ordem, os comentários do código inicial pelos traduzidos (só o texto do comentário muda). */
export function translateComments(code: string, cs: string[] | undefined): string {
  if (!cs?.length) return code;
  let k = 0;
  return code
    .split("\n")
    .map((line) => {
      const m = COMMENT.exec(line);
      if (!m || !m[1] || SKIP.test(line)) return line;
      const t = cs[k++];
      if (t === undefined) return line;
      return line.slice(0, m.index + m[0].length - m[1].length) + t;
    })
    .join("\n");
}

const cache = new Map<string, Item>();

/** O exercício, a aula ou o quiz no idioma pedido. Sem tradução (ou em português), devolve o original. */
export function loc(item: Item, lang: Lang): Item {
  if (lang !== "en") return item;
  const tr = ITEMS_EN[item.id];
  if (!tr) return item;
  const hit = cache.get(item.id);
  if (hit) return hit;
  let out: Item;
  switch (item.kind) {
    case "lesson":
      out = { ...item, title: tr.title, body: tr.body ?? item.body };
      break;
    case "program":
      out = { ...item, title: tr.title, brief: tr.brief ?? item.brief, hint: tr.hint ?? item.hint, starter: (item.id.startsWith("py-") || item.id.startsWith("bk-") ? translatePyComments : translateComments)(item.starter, tr.c) };
      break;
    case "lab":
      out = { ...item, title: tr.title, brief: tr.brief ?? item.brief, hint: tr.hint ?? item.hint, starter: (item.id.startsWith("py-") || item.id.startsWith("bk-") ? translatePyComments : translateComments)(item.starter, tr.c) };
      break;
    case "circuit":
      out = {
        ...item,
        title: tr.title,
        brief: tr.brief ?? item.brief,
        hint: tr.hint ?? item.hint,
        asks: item.asks?.map((a, i) => ({ ...a, label: tr.asks?.[i] ?? a.label })),
        checks: item.checks?.map((c, i) => ({ ...c, label: tr.checks?.[i] ?? c.label })),
      };
      break;
    case "sql":
      out = {
        ...item,
        title: tr.title,
        brief: tr.brief ?? item.brief,
        hint: tr.hint ?? item.hint,
        starter: tr.starter ?? item.starter,
        probes: item.probes?.map((p, i) => ({ ...p, label: tr.checks?.[i] ?? p.label })),
        rules: item.rules?.map((r, i) => ({ ...r, label: tr.checks?.[(item.probes?.length ?? 0) + i] ?? r.label })),
      };
      break;
    case "norm":
      out = { ...item, title: tr.title, brief: tr.brief ?? item.brief, hint: tr.hint ?? item.hint, asks: item.asks.map((a, i) => ({ ...a, label: tr.asks?.[i] ?? a.label })) };
      break;
    case "tx":
      out = {
        ...item,
        title: tr.title,
        brief: tr.brief ?? item.brief,
        hint: tr.hint ?? item.hint,
        qs: item.qs.map((q, i) => ({ ...q, q: tr.qs?.[i]?.q ?? q.q, explain: tr.qs?.[i]?.explain ?? q.explain, options: tr.qs?.[i]?.options ?? q.options })),
      };
      break;
    case "quiz":
      out = {
        ...item,
        title: tr.title,
        questions: item.questions.map((q, i) => {
          const t = tr.qs?.[i];
          if (!t) return q;
          if (q.type === "choice") return { ...q, q: t.q, explain: t.explain, options: t.options ?? q.options };
          if (q.type === "order") return { ...q, q: t.q, explain: t.explain, items: t.items ?? q.items };
          return { ...q, q: t.q, explain: t.explain };
        }),
      };
      break;
  }
  cache.set(item.id, out);
  return out;
}

export const trackTitle = (t: Track, lang: Lang): string => (lang === "en" ? (META_EN[t.id]?.title ?? t.title) : t.title);
export const trackBlurb = (t: Track, lang: Lang): string => (lang === "en" ? (META_EN[t.id]?.blurb ?? t.blurb) : t.blurb);
export const moduleTitle = (t: Track, m: Module, lang: Lang): string => (lang === "en" ? (META_EN[t.id]?.modules[m.id] ?? m.title) : m.title);
