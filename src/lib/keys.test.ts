import { describe, expect, it } from "vitest";
import { actionFor, labelFor, SCHEMES } from "./keys";

const ev = (o: Partial<KeyboardEventInit> & { key: string; code?: string }) => ({
  key: o.key,
  code: o.code ?? "",
  ctrlKey: !!o.ctrlKey,
  metaKey: false,
  shiftKey: !!o.shiftKey,
  altKey: !!o.altKey,
});

describe("atalhos", () => {
  it("esquema ButureBlocks", () => {
    expect(actionFor(ev({ key: "F9" }), "buture")).toBe("run");
    expect(actionFor(ev({ key: "F5", shiftKey: true }), "buture")).toBe("stop");
    expect(actionFor(ev({ key: "F10" }), "buture")).toBe("stepOver");
    expect(actionFor(ev({ key: "b", ctrlKey: true }), "buture")).toBe("navigator");
    expect(actionFor(ev({ key: "r", ctrlKey: true }), "buture")).toBeNull();
  });
  it("esquema Xcode", () => {
    expect(actionFor(ev({ key: "r", ctrlKey: true }), "xcode")).toBe("run");
    expect(actionFor(ev({ key: "b", ctrlKey: true }), "xcode")).toBe("build");
    expect(actionFor(ev({ key: ".", ctrlKey: true }), "xcode")).toBe("stop");
    expect(actionFor(ev({ key: "F6" }), "xcode")).toBe("stepOver");
    expect(actionFor(ev({ key: "F7" }), "xcode")).toBe("stepInto");
    expect(actionFor(ev({ key: "F8" }), "xcode")).toBe("stepOut");
    expect(actionFor(ev({ key: "F9" }), "xcode")).toBeNull();
  });
  it("comuns aos dois", () => {
    for (const scheme of ["buture", "xcode"] as const) {
      expect(actionFor(ev({ key: "p", ctrlKey: true }), scheme)).toBe("quickOpen");
      expect(actionFor(ev({ key: "0", code: "Digit0", ctrlKey: true }), scheme)).toBe("navigator");
      expect(actionFor(ev({ key: "0", code: "Digit0", ctrlKey: true, altKey: true }), scheme)).toBe("inspector");
      expect(actionFor(ev({ key: "y", ctrlKey: true, shiftKey: true }), scheme)).toBe("debugArea");
      expect(actionFor(ev({ key: "ƒ", code: "KeyF", altKey: true, shiftKey: true }), scheme)).toBe("format");
    }
  });
  it("rótulos e sem conflito dentro de um esquema", () => {
    expect(labelFor("buture", "run")).toBe("F9");
    expect(labelFor("xcode", "run")).toBe("CTRL+R".replace("CTRL", "Ctrl"));
    for (const [name, table] of Object.entries(SCHEMES)) {
      const seen = new Map<string, string>();
      for (const [action, list] of Object.entries(table)) {
        for (const b of list ?? []) {
          const id = JSON.stringify([b.key, b.code, !!b.ctrl, !!b.shift, !!b.alt]);
          expect(seen.get(id), `${name}: ${action} conflita com ${seen.get(id)}`).toBeUndefined();
          seen.set(id, action);
        }
      }
    }
  });
});
