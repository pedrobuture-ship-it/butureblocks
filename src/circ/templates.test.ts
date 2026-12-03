import { describe, expect, it } from "vitest";
import { parseCir } from "./doc";
import { Session } from "./session";
import { CIRC_CODE } from "./templates";

describe("modelos da bancada", () => {
  for (const [id, code] of Object.entries(CIRC_CODE)) {
    it(`${id} lê, monta e converge`, () => {
      const { doc, errors } = parseCir(code);
      expect(errors).toEqual([]);
      const s = new Session(doc);
      expect(s.problems).toEqual([]);
      expect(s.op()?.ok).toBe(true);
    });
  }
});
