import { describe, expect, it } from "vitest";
import { asList, asObject, asString, parseMi } from "./mi";

describe("parseMi", () => {
  it("parses a stopped record with nested frame", () => {
    const r = parseMi(
      '*stopped,reason="breakpoint-hit",disp="keep",bkptno="1",frame={addr="0x1",func="main",args=[],file="a.c",fullname="/tmp/a.c",line="5"},thread-id="1"',
    );
    expect(r.kind).toBe("exec");
    expect(r.cls).toBe("stopped");
    expect(asString(r.data?.reason)).toBe("breakpoint-hit");
    const f = asObject(r.data?.frame);
    expect(asString(f.line)).toBe("5");
    expect(asString(f.fullname)).toBe("/tmp/a.c");
  });
  it("parses result with token and variable list", () => {
    const r = parseMi('12^done,variables=[{name="i",value="3"},{name="v",value="{1, 2, 3}"}]');
    expect(r.token).toBe(12);
    const vars = asList(r.data?.variables).map(asObject);
    expect(vars.map((v) => asString(v.name))).toEqual(["i", "v"]);
    expect(asString(vars[1]?.value)).toBe("{1, 2, 3}");
  });
  it("parses lists of key=value pairs", () => {
    const r = parseMi('^done,stack=[frame={level="0",func="f"},frame={level="1",func="main"}]');
    const frames = asList(r.data?.stack).map((x) => asObject(asObject(x).frame));
    expect(frames.map((f) => asString(f.func))).toEqual(["f", "main"]);
  });
  it("handles escapes in console stream and errors", () => {
    expect(parseMi('~"oi \\"mundo\\"\\n"').text).toBe('oi "mundo"\n');
    const e = parseMi('^error,msg="No symbol \\"x\\" in current context."');
    expect(e.cls).toBe("error");
    expect(asString(e.data?.msg)).toBe('No symbol "x" in current context.');
  });
  it("recognizes prompt", () => {
    expect(parseMi("(gdb) ").kind).toBe("prompt");
  });
});
