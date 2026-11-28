import { useT } from "@/lib/i18n";
import { useApp } from "@/store/app";

function threat(warnings: number, exit: number | null): 0 | 1 | 2 {
  let lvl: 0 | 1 | 2 = warnings === 0 ? 0 : warnings <= 3 ? 1 : 2;
  if (exit !== 0 && exit !== null && lvl < 1) lvl = 1;
  return lvl;
}

export function Profile() {
  const t = useT();
  const p = useApp((s) => s.profile);
  if (!p) return <div className="empty">{t("prof.empty")}</div>;
  const lvl = threat(p.warnings, p.exitCode);
  const label = [t("prof.threat.low"), t("prof.threat.mid"), t("prof.threat.high")][lvl];
  const mem = p.peakKb == null ? t("prof.na") : p.peakKb > 1024 ? `${(p.peakKb / 1024).toFixed(1)} MB` : `${p.peakKb} KB`;
  const tiles: [string, string, string?][] = [
    [t("prof.exit"), String(p.exitCode ?? "?"), p.exitCode === 0 ? "good" : "bad"],
    [t("prof.time"), p.runMs < 1000 ? `${p.runMs} ms` : `${(p.runMs / 1000).toFixed(2)} s`],
    [t("prof.mem"), mem],
    [t("prof.compile"), `${p.compileMs} ms`],
    [t("prof.lines"), String(p.lines)],
  ];
  return (
    <div className="profile">
      <div className="profile-head">
        <span className="stitle">{t("prof.title")}</span>
        <span className="pname">{p.name}</span>
      </div>
      <div className="tiles">
        {tiles.map(([k, v, tone]) => (
          <div key={k} className={`tile ${tone ?? ""}`}>
            <span className="tk">{k}</span>
            <span className="tv">{v}</span>
          </div>
        ))}
        <div className={`tile threat lvl${lvl}`}>
          <span className="tk">{t("prof.threat")}</span>
          <span className="tv">{label}</span>
          <span className="meter">
            {[0, 1, 2].map((i) => (
              <i key={i} className={i <= lvl ? "on" : ""} />
            ))}
          </span>
          <span className="tsub">
            {p.warnings} {t("prof.warnings")}
          </span>
        </div>
      </div>
    </div>
  );
}
