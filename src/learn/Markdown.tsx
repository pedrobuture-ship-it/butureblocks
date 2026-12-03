import { Code2 } from "lucide-react";
import { Fragment, type ReactNode } from "react";
import { newTab } from "@/store/actions";
import { useT } from "@/lib/i18n";

/** Texto com `código` e **negrito**. */
export function Inline({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith("`") && p.endsWith("`") && p.length > 2) return <code key={i}>{p.slice(1, -1)}</code>;
        if (p.startsWith("**") && p.endsWith("**") && p.length > 4) return <strong key={i}>{p.slice(2, -2)}</strong>;
        return <Fragment key={i}>{p}</Fragment>;
      })}
    </>
  );
}

type Block =
  | { t: "p"; text: string }
  | { t: "h"; text: string }
  | { t: "code"; lang: string; code: string }
  | { t: "ul"; items: string[] }
  | { t: "ol"; items: string[] }
  | { t: "table"; head: string[]; rows: string[][] };

const cells = (line: string): string[] =>
  line
    .trim()
    .replace(/^\||\|$/g, "")
    .split(/(?<!\\)\|/) // "\|" é uma barra dentro da célula (ex.: o operador | em código)
    .map((c) => c.trim().replace(/\\\|/g, "|"));

export function parse(src: string): Block[] {
  const lines = src.replace(/\r\n/g, "\n").split("\n");
  const out: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i] ?? "";
    if (line.startsWith("```")) {
      const lang = line.slice(3).trim();
      const buf: string[] = [];
      i++;
      while (i < lines.length && !(lines[i] ?? "").startsWith("```")) buf.push(lines[i++] ?? "");
      i++;
      out.push({ t: "code", lang, code: buf.join("\n") });
    } else if (line.startsWith("## ")) {
      out.push({ t: "h", text: line.slice(3) });
      i++;
    } else if (line.startsWith("### ")) {
      out.push({ t: "h", text: line.slice(4) });
      i++;
    } else if (line.startsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length && (lines[i] ?? "").startsWith("|")) rows.push(cells(lines[i++] ?? ""));
      const head = rows[0] ?? [];
      out.push({ t: "table", head, rows: rows.slice(2) });
    } else if (/^- /.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^- /.test(lines[i] ?? "")) items.push((lines[i++] ?? "").slice(2));
      out.push({ t: "ul", items });
    } else if (/^\d+\. /.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\. /.test(lines[i] ?? "")) items.push((lines[i++] ?? "").replace(/^\d+\. /, ""));
      out.push({ t: "ol", items });
    } else if (line.trim() === "") {
      i++;
    } else {
      const buf: string[] = [];
      while (i < lines.length) {
        const l = lines[i] ?? "";
        if (l.trim() === "" || l.startsWith("```") || l.startsWith("## ") || l.startsWith("|") || /^- /.test(l) || /^\d+\. /.test(l)) break;
        buf.push(l);
        i++;
      }
      out.push({ t: "p", text: buf.join(" ") });
    }
  }
  return out;
}

export function Markdown({ source }: { source: string }): ReactNode {
  const t = useT();
  return (
    <div className="md">
      {parse(source).map((b, i) => {
        switch (b.t) {
          case "h":
            return <h4 key={i}>{b.text}</h4>;
          case "p":
            return (
              <p key={i}>
                <Inline text={b.text} />
              </p>
            );
          case "ul":
            return (
              <ul key={i}>
                {b.items.map((x, j) => (
                  <li key={j}>
                    <Inline text={x} />
                  </li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={i}>
                {b.items.map((x, j) => (
                  <li key={j}>
                    <Inline text={x} />
                  </li>
                ))}
              </ol>
            );
          case "table":
            return (
              <table key={i}>
                <thead>
                  <tr>
                    {b.head.map((h, j) => (
                      <th key={j}>
                        <Inline text={h} />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {b.rows.map((r, j) => (
                    <tr key={j}>
                      {r.map((c, k) => (
                        <td key={k}>
                          <Inline text={c} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            );
          case "code":
            return (
              <div className="mdcode" key={i}>
                <pre>
                  <code>{b.code}</code>
                </pre>
                {(b.lang === "c" || b.lang === "asm" || b.lang === "python" || b.lang === "py") && (
                  <button className="btn small" onClick={() => newTab(b.code.endsWith("\n") ? b.code : `${b.code}\n`, undefined, undefined, b.lang === "asm" ? "asm" : b.lang === "c" ? "c" : "py")}>
                    <Code2 size={13} /> {t("learn.toEditor")}
                  </button>
                )}
              </div>
            );
        }
      })}
    </div>
  );
}
