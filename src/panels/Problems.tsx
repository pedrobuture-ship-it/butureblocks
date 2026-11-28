import { Check, ChevronDown, ChevronRight, CircleX, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { useT } from "@/lib/i18n";
import { activeTab, useApp } from "@/store/app";
import { gotoDiagnostic, liveEligible } from "@/store/actions";
import { basename } from "@/lib/paths";

export function Problems() {
  const t = useT();
  const diagnostics = useApp((s) => s.diagnostics);
  const liveTabId = useApp((s) => s.live?.tabId);
  const liveDiags = useApp((s) => s.live?.diags);
  const tabId = useApp((s) => s.activeId);
  const tabPath = useApp((s) => activeTab(s).path);
  const tabName = useApp((s) => activeTab(s).name);
  const tab = { id: tabId, path: tabPath, name: tabName };
  const raw = useApp((s) => s.rawOutput);
  const [showRaw, setShowRaw] = useState(false);

  const useLive = liveEligible(tab) && liveDiags && liveTabId === tab.id;
  const list = useLive ? [...diagnostics.filter((d) => d.line === 0), ...liveDiags] : diagnostics;

  return (
    <div className="problems">
      {list.length === 0 ? (
        <div className="empty good"><Check size={16} /> {t("problems.empty")}</div>
      ) : (
        list.map((d, i) => (
          <button key={`${d.file}:${d.line}:${d.col}:${i}`} className={`problem ${d.severity}`} onClick={() => void gotoDiagnostic(d)}>
            <span className="sev">{d.severity === "error" ? <CircleX size={16} /> : <TriangleAlert size={16} />}</span>
            <span className="pbody">
              <span className="ptitle">{d.friendly?.title ?? d.message}</span>
              {d.friendly?.tip && <span className="ptip">{d.friendly.tip}</span>}
              {d.friendly && <span className="praw">{d.message}</span>}
            </span>
            <span className="ploc">
              {d.file && d.file !== "<stdin>" ? `${basename(d.file)}:` : ""}
              {d.line > 0 ? `${t("problems.line")} ${d.line}` : ""}
            </span>
          </button>
        ))
      )}
      {raw.trim() && (
        <div className="rawbox">
          <button className="link" onClick={() => setShowRaw(!showRaw)}>
            {showRaw ? <ChevronDown size={14} /> : <ChevronRight size={14} />} {t("problems.raw")}
          </button>
          {showRaw && <pre>{raw}</pre>}
        </div>
      )}
    </div>
  );
}
