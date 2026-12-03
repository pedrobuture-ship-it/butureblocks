import { Check, ChartColumn, Copy, Flame, Lock, LockOpen, Repeat, ShieldCheck, Star, Target } from "lucide-react";
import { useMemo, useState } from "react";
import { Modal } from "@/hud/Dialogs";
import { useT } from "@/lib/i18n";
import type { CodeMode } from "@/lib/modes";
import { copyText } from "@/lib/about";
import { openChallenge, openItem, openReview } from "@/store/actions";
import { useApp } from "@/store/app";
import { useProgress } from "@/store/progress";
import { useSettings } from "@/store/settings";
import { ACHIEVEMENTS } from "./achievements";
import {
  GOALS,
  UNLOCK_AT,
  addDays,
  bandOf,
  currentStreak,
  dayKey,
  dueReviews,
  levelOf,
  levelStart,
  missions,
  moduleFrac,
  moduleLock,
  moduleStars,
  totalXp,
  type Game,
} from "./game";
import { loc, trackTitle as trackName } from "./localize";
import { challengePool, reviewable } from "./synthetic";
import { ALL_TRACKS, ITEMS, itemsOfMode, tracksOf } from "./tracks";
import type { Item, Track } from "./types";

/** O estado derivado que a barra lateral e o painel precisam. */
export function useGame() {
  const game = useProgress((s) => s.game);
  const lang = useSettings((s) => s.lang);
  const goal = useSettings((s) => s.dailyGoal);
  const free = useSettings((s) => s.freeMode);
  const today = dayKey();
  return useMemo(() => {
    const xp = totalXp(game, ITEMS);
    const lv = levelOf(xp);
    const streak = currentStreak(game.streak, today);
    const due = dueReviews(game, today).filter((id) => reviewable(id, lang));
    return { game, lang, goal, free, today, xp, lv, streak, due, todayXp: game.history[today] ?? 0 };
  }, [game, lang, goal, free, today]);
}

/** Primeiro item ainda não feito num módulo aberto das trilhas do modo atual (para "continue de onde parou"). */
function nextItem(game: Game, free: boolean, mode: CodeMode): Item | null {
  for (const tr of tracksOf(mode)) {
    for (let i = 0; i < tr.modules.length; i++) {
      if (moduleLock(tr, i, { g: game, free }) === "locked") continue;
      const it = tr.modules[i]?.items.find((x) => !game.completed.includes(x.id));
      if (it) return it;
    }
  }
  return null;
}

/* ───────────── a coruja ───────────── */

function Owl() {
  const t = useT();
  const mode = useApp((s) => s.mode);
  const tips = useSettings((s) => s.owlTips);
  const g = useGame();
  const choose = useProgress((s) => s.chooseGoal);
  if (!tips) return null;
  const next = nextItem(g.game, g.free, mode);
  let text: string;
  let action: { label: string; run: () => void } | null = null;
  let goals = false;
  if (!g.game.goalChosen) {
    text = t("game.owl.goal");
    goals = true;
  } else if (g.due.length > 0) {
    text = t("game.owl.reviews", { n: g.due.length });
    action = { label: t("game.reviewGo"), run: () => openReview(g.due[0] as string) };
  } else if (g.streak.count > 0 && g.todayXp < g.goal) {
    text = t("game.owl.streak", { n: g.goal - g.todayXp, d: g.streak.count });
    if (next) action = { label: t("game.owl.go"), run: () => openItem(next.id) };
  } else if (g.lv.need - g.lv.into <= Math.max(10, g.lv.need * 0.2)) {
    text = t("game.owl.level", { n: g.lv.need - g.lv.into, m: g.lv.level + 1 });
    if (next) action = { label: t("game.owl.go"), run: () => openItem(next.id) };
  } else if (next) {
    text = g.game.completed.length === 0 ? t("game.owl.start") : t("game.owl.next", { t: loc(next, g.lang).title });
    action = { label: t("game.owl.go"), run: () => openItem(next.id) };
  } else {
    text = t("game.owl.done");
  }
  return (
    <div className="owlcard">
      <img src="/logo.svg" alt="" width={28} height={28} />
      <div>
        <p>{text}</p>
        {goals && (
          <div className="owlgoals">
            {GOALS.map((x) => (
              <button key={x} className="btn small" onClick={() => choose(x)}>
                {x} XP
              </button>
            ))}
          </div>
        )}
        {action && (
          <button className="btn small primary" onClick={action.run}>
            {action.label}
          </button>
        )}
      </div>
    </div>
  );
}

/* ───────────── cabeçalho das trilhas ───────────── */

export function GameHeader() {
  const t = useT();
  const g = useGame();
  const [open, setOpen] = useState(false);
  const ms = missions(g.game, g.today, g.goal, g.due.length > 0);
  const label = (id: string) => (id === "review" && g.due.length === 0 && !ms[1]?.done ? t("game.m.review2") : t(`game.m.${id}` as "game.m.item"));
  return (
    <>
      <div className="rank game" data-level={g.lv.level}>
        <div className="grow">
          <div>
            <span className="tk">{bandOf(g.lv.level, g.lang)}</span>
            <b>{t("game.level", { n: g.lv.level })}</b>
          </div>
          <button className="ibtn" title={t("game.progress")} aria-label={t("game.progress")} onClick={() => useApp.getState().set({ progressOpen: true })}>
            <ChartColumn size={16} />
          </button>
        </div>
        <div className="xpbar">
          <i style={{ width: `${Math.round(g.lv.frac * 100)}%` }} />
        </div>
        <div className="xp">
          {g.lv.into} / {g.lv.need} XP · {t("game.toNext", { n: g.lv.need - g.lv.into, m: g.lv.level + 1 })}
        </div>
        <div className="gchips">
          <span className={`gchip ${g.streak.count > 0 ? "hot" : ""}`} title={t("game.streak", { n: g.streak.count, p: g.game.streak.protections })}>
            <Flame size={14} /> {g.streak.count}
            {g.game.streak.protections > 0 && (
              <span className="shield">
                <ShieldCheck size={12} /> {g.game.streak.protections}
              </span>
            )}
          </span>
          <span className="gchip" title={t("game.goal")}>
            <Target size={14} /> {t("game.goalOf", { a: Math.min(g.todayXp, 9999), b: g.goal })}
          </span>
        </div>
        <div className="xpbar thin">
          <i style={{ width: `${Math.min(100, Math.round((g.todayXp / g.goal) * 100))}%` }} />
        </div>
        <button className="mhead" aria-expanded={open} onClick={() => setOpen(!open)}>
          {t("game.missions")} · {ms.filter((m) => m.done).length}/3
        </button>
        {open && (
          <ul className="missions">
            {ms.map((m) => (
              <li key={m.id} className={m.done ? "done" : ""}>
                {m.done ? <Check size={13} /> : <span className="dot" />} {label(m.id)}
              </li>
            ))}
          </ul>
        )}
        <button className={`btn small revbtn ${g.due.length > 0 ? "primary" : ""}`} disabled={g.due.length === 0} onClick={() => openReview(g.due[0] as string)}>
          <Repeat size={14} /> {t("game.review")} · {g.due.length > 0 ? t("game.reviewN", { n: g.due.length }) : t("game.reviewNone")}
        </button>
      </div>
      <Owl />
    </>
  );
}

/* ───────────── módulo: cadeado, estrelas, desafio ───────────── */

export function ModuleBar({ track, idx, title }: { track: Track; idx: number; title: string }) {
  const t = useT();
  const lang = useSettings((s) => s.lang);
  const game = useProgress((s) => s.game);
  const free = useSettings((s) => s.freeMode);
  const force = useProgress((s) => s.force);
  const m = track.modules[idx];
  if (!m) return null;
  const lock = moduleLock(track, idx, { g: game, free });
  const locked = lock === "locked";
  const st = moduleStars(m, game);
  const frac = moduleFrac(m, game);
  const canChallenge = challengePool(track, idx, lang) >= 3;
  return (
    <div className={`tmodhead ${locked ? "locked" : ""}`} data-module={m.id} data-lock={lock}>
      <div className="tmodtitle">
        {locked ? <Lock size={12} /> : lock === "forced" ? <LockOpen size={12} /> : null} {title}
        <span className="mstars" title={`${st.got}/${st.max}`}>
          <Star size={11} fill={frac >= 1 && st.got === st.max ? "currentColor" : "none"} /> {st.got}/{st.max}
        </span>
      </div>
      {locked && (
        <div className="lockbox">
          <p>{t("game.lockedMsg").replace("80%", `${Math.round(UNLOCK_AT * 100)}%`)}</p>
          <div className="lockbtns">
            {canChallenge && (
              <button className="btn small" data-act="challenge" onClick={() => openChallenge(m.id)}>
                {t("game.challengeBtn")}
              </button>
            )}
            <button className="btn small" data-act="force" onClick={() => force(m.id, true)}>
              <LockOpen size={13} /> {t("game.force")}
            </button>
          </div>
        </div>
      )}
      {lock === "forced" && (
        <button className="relock" onClick={() => force(m.id, false)}>
          {t("game.forced")} · {t("game.relock")}
        </button>
      )}
    </div>
  );
}

export const isModuleLocked = (track: Track, idx: number, g: Game, free: boolean): boolean => moduleLock(track, idx, { g, free }) === "locked";

/* ───────────── painel "Seu progresso" ───────────── */

function Heatmap({ game, goal }: { game: Game; goal: number }) {
  const today = dayKey();
  // 12 semanas, terminando na semana de hoje (domingo no topo)
  const dow = new Date().getDay();
  const start = addDays(today, -(12 * 7 - 1) - (6 - dow));
  const cells: { day: string; xp: number }[] = [];
  for (let i = 0; i < 12 * 7 + (6 - dow); i++) {
    const d = addDays(start, i);
    cells.push({ day: d, xp: game.history[d] ?? 0 });
  }
  const level = (xp: number) => (xp <= 0 ? 0 : xp < goal / 2 ? 1 : xp < goal ? 2 : 3);
  return (
    <div className="heat" role="img" aria-label="calendar">
      {cells.map((c) => (
        <i key={c.day} className={`h${level(c.xp)} ${c.day > today ? "fut" : ""}`} title={`${c.day}: ${c.xp} XP`} />
      ))}
    </div>
  );
}

export function ProgressDialog() {
  const t = useT();
  const g = useGame();
  const [copied, setCopied] = useState(false);
  const [paste, setPaste] = useState("");
  const [msg, setMsg] = useState("");
  const stars = Object.values(g.game.stars).reduce((s, n) => s + n, 0);
  const week = (from: number) => {
    let s = 0;
    for (let i = from; i < from + 7; i++) s += g.game.history[addDays(g.today, -i)] ?? 0;
    return s;
  };
  const got = ACHIEVEMENTS.filter((a) => g.game.achievements[a.id]).length;
  const close = () => useApp.getState().set({ progressOpen: false });
  const groups = ["mastery", "habit", "explore"] as const;
  return (
    <Modal title={t("game.p.title")} onClose={close} wide>
      <div className="pgrid">
        <div className="pstat">
          <b>{t("game.level", { n: g.lv.level })}</b>
          <span>
            {bandOf(g.lv.level, g.lang)} · {g.xp} XP · {levelStart(g.lv.level + 1)} {t("game.p.xp")}
          </span>
        </div>
        <div className="pstat">
          <b>
            <Flame size={16} /> {g.streak.count}
          </b>
          <span>
            {t("game.p.best")}: {g.game.streak.best}
          </span>
        </div>
        <div className="pstat">
          <b>{g.game.completed.length}</b>
          <span>
            {t("game.p.items")} · {itemsOfMode("c").length + itemsOfMode("asm").length}
          </span>
        </div>
        <div className="pstat">
          <b>
            <Star size={16} /> {stars}
          </b>
          <span>
            {t("game.p.stars")} · {g.game.stats.reviewsDone} {t("game.p.reviews").toLowerCase()}
          </span>
        </div>
      </div>
      <h5 className="stitle" style={{ margin: "16px 0 8px" }}>
        {t("game.p.calendar")}
      </h5>
      <Heatmap game={g.game} goal={g.goal} />
      <p className="dim" style={{ fontSize: 12.5 }}>
        {t("game.p.week", { a: week(0), b: week(7) })}
      </p>
      <h5 className="stitle" style={{ margin: "16px 0 8px" }}>
        {t("game.p.tracks")}
      </h5>
      <div className="tstars">
        {ALL_TRACKS.map((tr) => {
          const items = tr.modules.flatMap((m) => m.items);
          const n3 = items.filter((i) => (g.game.stars[i.id] ?? 0) >= 3).length;
          return (
            <div key={tr.id}>
              <span>{trackName(tr, g.lang)}</span>
              <div className="xpbar thin">
                <i style={{ width: `${items.length ? (n3 / items.length) * 100 : 0}%` }} />
              </div>
              <small>
                {n3}/{items.length}
              </small>
            </div>
          );
        })}
      </div>
      <h5 className="stitle" style={{ margin: "16px 0 8px" }}>
        {t("game.p.ach", { a: got, b: ACHIEVEMENTS.length })}
      </h5>
      {groups.map((gr) => (
        <div key={gr} className="agroup">
          <small>{t(`game.g.${gr}` as "game.g.habit")}</small>
          <div className="alist">
            {ACHIEVEMENTS.filter((a) => a.group === gr).map((a) => {
              const on = !!g.game.achievements[a.id];
              return (
                <div key={a.id} className={`ach ${on ? "on" : ""}`} data-ach={a.id} title={on ? g.game.achievements[a.id] : ""}>
                  <Star size={14} fill={on ? "currentColor" : "none"} />
                  <span>
                    <b>{a.hidden && !on ? "???" : a.title[g.lang]}</b>
                    <small>{a.hidden && !on ? t("game.p.hidden") : a.desc[g.lang]}</small>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ))}
      <h5 className="stitle" style={{ margin: "16px 0 8px" }}>
        {t("game.p.export")} / {t("game.p.import")}
      </h5>
      <div className="pio">
        <button
          className="btn small"
          onClick={() => {
            void copyText(useProgress.getState().exportJson()).then((ok) => {
              setCopied(ok);
              setTimeout(() => setCopied(false), 1500);
            });
          }}
        >
          {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? t("game.p.copied") : t("game.p.export")}
        </button>
        <textarea rows={2} placeholder={t("game.p.paste")} value={paste} onChange={(e) => setPaste(e.target.value)} />
        <button
          className="btn small"
          disabled={!paste.trim()}
          onClick={() => {
            const ok = useProgress.getState().importJson(paste.trim());
            setMsg(ok ? t("game.p.importOk") : t("game.p.importBad"));
            if (ok) setPaste("");
          }}
        >
          {t("game.p.import")}
        </button>
        {msg && <small className="dim">{msg}</small>}
      </div>
    </Modal>
  );
}

