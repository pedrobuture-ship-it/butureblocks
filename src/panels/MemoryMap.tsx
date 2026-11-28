import { addrOf, parseGdbValue, type Node } from "@/debug/memviz";
import type { DebugVar } from "@/store/app";

function Cell({ node, owners, depth = 0 }: { node: Node; owners: Map<bigint, string>; depth?: number }) {
  if (node.kind === "scalar") return <span className="mcell">{node.text}</span>;
  if (node.kind === "pointer") {
    const a = addrOf(node.addr);
    const target = a != null && a !== 0n ? owners.get(a) : undefined;
    return (
      <span className={`mcell ptr ${target ? "linked" : ""}`}>
        {node.str ?? node.addr}
        {target && <em> → {target}</em>}
        {a === 0n && <em> NULL</em>}
      </span>
    );
  }
  if (node.kind === "array") {
    return (
      <span className="marray">
        {node.items.map((it, i) => (
          <span key={i} className="mslot">
            <small>{i}</small>
            <Cell node={it} owners={owners} depth={depth + 1} />
          </span>
        ))}
      </span>
    );
  }
  return (
    <span className="mstruct">
      {node.fields.map((f) => (
        <span key={f.name} className="mfield">
          <b>{f.name}</b>
          <Cell node={f.value} owners={owners} depth={depth + 1} />
        </span>
      ))}
    </span>
  );
}

export function MemoryMap({ vars }: { vars: DebugVar[] }) {
  const owners = new Map<bigint, string>();
  for (const v of vars) {
    const a = v.addr ? addrOf(v.addr) : null;
    if (a != null) owners.set(a, v.name);
  }
  return (
    <div className="memmap">
      {vars.map((v) => {
        const node = parseGdbValue(v.value);
        return (
          <div key={v.name} className={`mnode ${node.kind}`}>
            <div className="mhead">
              <span className="mport" />
              <b>{v.name}</b>
              {v.addr && <small>{(addrOf(v.addr) ?? 0n).toString(16).replace(/^/, "0x")}</small>}
            </div>
            <Cell node={node} owners={owners} />
          </div>
        );
      })}
    </div>
  );
}
