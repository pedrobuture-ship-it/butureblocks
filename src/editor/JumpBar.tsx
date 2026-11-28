import { ChevronRight, FileCode2, Folder } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useT } from "@/lib/i18n";
import { basename } from "@/lib/paths";
import { symbolAt } from "@/lib/symbols";
import { activeTab, useApp } from "@/store/app";

/** Trilha de navegação acima do editor: pasta › arquivo › função (ou rótulo) onde o cursor está. */
export function JumpBar() {
  const t = useT();
  const tab = useApp((s) => activeTab(s));
  const project = useApp((s) => s.project);
  const live = useApp((s) => s.cursor);
  // a posição do cursor só aparece depois de uma pausa: atualizar a cada tecla custava ~14 ms por tecla
  const [cursor, setCursor] = useState(live);
  useEffect(() => {
    const id = setTimeout(() => setCursor(live), 120);
    return () => clearTimeout(id);
  }, [live]);
  const sym = useMemo(() => symbolAt(tab.doc, cursor.line, tab.mode), [tab.doc, cursor.line, tab.mode]);
  const inProject = !!project && !!tab.path && tab.path.startsWith(project.dir);
  return (
    <div className="jumpbar" aria-label="jump bar">
      {inProject && project && (
        <span className="crumb">
          <Folder size={12} /> {basename(project.dir)}
        </span>
      )}
      <span className="crumb">
        <FileCode2 size={12} /> <b>{tab.name}</b>
      </span>
      {sym && (
        <span className="crumb">
          <ChevronRight size={0} />
          <b>{tab.mode === "c" ? `${sym.name}()` : `${sym.name}:`}</b>
        </span>
      )}
      <span className="pos">
        {t("misc.line")} {cursor.line}, {t("misc.col")} {cursor.col}
      </span>
    </div>
  );
}
