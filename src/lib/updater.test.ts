import { describe, expect, it } from "vitest";
import { percent, pickNotes, shouldNotify } from "./updater";

describe("atualizador", () => {
  it("escolhe as notas no idioma certo", () => {
    const body = "- Classes em Python\n- Trilha de POO\n\n---\n\n- Classes in Python\n- OOP track";
    expect(pickNotes(body, "pt")).toBe("- Classes em Python\n- Trilha de POO");
    expect(pickNotes(body, "en")).toBe("- Classes in Python\n- OOP track");
  });
  it("sem separador mostra o texto inteiro; sem notas, vazio", () => {
    expect(pickNotes("Só uma parte", "en")).toBe("Só uma parte");
    expect(pickNotes(undefined, "pt")).toBe("");
    expect(pickNotes("a\r\n---\r\nb", "en")).toBe("b");
  });
  it("porcentagem do download", () => {
    expect(percent(50, 200)).toBe(25);
    expect(percent(500, 200)).toBe(100);
    expect(percent(10, undefined)).toBeNull();
    expect(percent(10, 0)).toBeNull();
  });
  it("versão pulada só some do aviso automático", () => {
    expect(shouldNotify("0.2.0", "0.2.0", false)).toBe(false);
    expect(shouldNotify("0.2.0", "0.2.0", true)).toBe(true);
    expect(shouldNotify("0.2.1", "0.2.0", false)).toBe(true);
    expect(shouldNotify("0.2.0", null, false)).toBe(true);
  });
});
