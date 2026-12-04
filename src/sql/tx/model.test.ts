import { describe, expect, it } from "vitest";
import { parseStep, run, type Iso } from "./model";

const go = (steps: string[], iso: [Iso, Iso], init: Record<string, number> = { a: 100, b: 100 }) => run(steps.map(parseStep), iso, init);
const last = (r: ReturnType<typeof go>) => r.frames[r.frames.length - 1] as ReturnType<typeof go>["frames"][number];
const texts = (r: ReturnType<typeof go>) => r.events.map((e) => `${e.s}:${e.text}`);

describe("modelo de transações", () => {
  it("leitura suja não existe", () => {
    const r = go(["1:begin", "1:update a=50", "2:begin", "2:select a", "1:rollback", "2:commit"], ["rc", "rc"]);
    expect(texts(r)).toContain("2:a = 100");
    expect(last(r).committed.a).toBe(100);
  });
  it("leitura não repetível em READ COMMITTED, não em REPEATABLE READ", () => {
    const steps = ["1:begin", "1:select a", "2:begin", "2:update a=50", "2:commit", "1:select a", "1:commit"];
    const rc = texts(go(steps, ["rc", "rc"]));
    expect(rc.filter((t) => t.startsWith("1:a ="))).toEqual(["1:a = 100", "1:a = 50"]);
    const rr = texts(go(steps, ["rr", "rr"]));
    expect(rr.filter((t) => t.startsWith("1:a ="))).toEqual(["1:a = 100", "1:a = 100"]);
  });
  it("atualização concorrente: RC espera e aplica; RR dá erro de serialização", () => {
    const steps = ["1:begin", "1:update a=a-30", "2:begin", "2:update a=a-50", "1:commit", "2:commit"];
    const rc = go(steps, ["rc", "rc"]);
    expect(texts(rc).some((t) => t.startsWith("2:⏳"))).toBe(true);
    expect(last(rc).committed.a).toBe(20);
    const rr = go(steps, ["rr", "rr"]);
    expect(texts(rr).some((t) => t.includes("40001"))).toBe(true);
    expect(last(rr).committed.a).toBe(70);
  });
  it("fantasma: RC vê a linha nova; RR não", () => {
    const steps = ["1:begin", "1:select count", "2:begin", "2:insert c=5", "2:commit", "1:select count", "1:commit"];
    const rc = texts(go(steps, ["rc", "rc"])).filter((t) => t.startsWith("1:count"));
    expect(rc).toEqual(["1:count = 2", "1:count = 3"]);
    const rr = texts(go(steps, ["rr", "rr"])).filter((t) => t.startsWith("1:count"));
    expect(rr).toEqual(["1:count = 2", "1:count = 2"]);
  });
  it("write skew: passa em RR, é barrado em SERIALIZABLE", () => {
    const steps = ["1:begin", "2:begin", "1:select sum", "2:select sum", "1:update a=0", "2:update b=0", "1:commit", "2:commit"];
    const rr = go(steps, ["rr", "rr"], { a: 1, b: 1 });
    expect(last(rr).committed).toEqual({ a: 0, b: 0 });
    const ser = go(steps, ["ser", "ser"], { a: 1, b: 1 });
    expect(texts(ser).some((t) => t.includes("40001"))).toBe(true);
    expect(last(ser).committed).toEqual({ a: 0, b: 1 });
  });
  it("deadlock", () => {
    const r = go(["1:begin", "2:begin", "1:update a=a+1", "2:update b=b+1", "1:update b=b+1", "2:update a=a+1", "1:commit", "2:commit"], ["rc", "rc"]);
    expect(texts(r).some((t) => t.includes("40P01"))).toBe(true);
    expect(last(r).committed).toEqual({ a: 101, b: 101 });
  });
  it("aborto desfaz as escritas", () => {
    const r = go(["1:begin", "1:update a=5", "1:rollback"], ["rc", "rc"]);
    expect(last(r).committed.a).toBe(100);
  });
});
