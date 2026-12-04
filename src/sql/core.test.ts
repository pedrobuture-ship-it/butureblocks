// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";
import { localBackend } from "./local";
import { splitSql, stripSql } from "./split";
import type { SqlCore } from "./core";

let be: SqlCore;
beforeAll(async () => {
  be = await localBackend();
}, 60000);

describe("divisor de instruções", () => {
  it("respeita textos, comentários e $$", () => {
    const s = splitSql("select 'a;b'; -- x; y\nselect 2; /* ; */ create function f() returns int as $$ begin return 1; end $$ language plpgsql;");
    expect(s.length).toBe(3);
    expect(s[0]?.sql).toBe("select 'a;b'");
    expect(s[1]?.sql).toMatch(/select 2$/);
    expect(s[2]?.sql).toMatch(/\$\$ language plpgsql$/);
  });
  it("tira comentários", () => {
    expect(stripSql("select 1 -- join\n, 'join'")).not.toMatch(/join/);
  });
});

describe("motor", () => {
  it("povoa os bancos e responde", async () => {
    for (const db of ["loja", "escola", "clinica", "vendas"] as const) {
      await be.reset(db, 0);
      const sc = await be.schema();
      expect(sc.tables.length).toBeGreaterThan(0);
      await be.reset(db, 1);
    }
    await be.reset("loja");
    const r = await be.run("select count(*) as n from clientes; insert into categorias (nome) values ('Nova'); select * from nada;");
    expect(r[0]?.rows[0]?.[0]).toBe("18");
    expect(r[1]?.tag).toBe("INSERT 0 1");
    expect(r[2]?.error?.code).toBe("42P01");
  });
  it("reset apaga papéis e tabelas criadas", async () => {
    await be.reset("vazio");
    await be.run("create table t(a int); create role aluno1;");
    await be.reset("vazio");
    const sc = await be.schema();
    expect(sc.tables).toEqual([]);
    expect(sc.roles).toEqual([]);
  });
  it("explain devolve o plano", async () => {
    await be.reset("vendas");
    const p = (await be.explain("select * from vendas where id = 5", false)) as { Plan: { "Node Type": string } };
    expect(p.Plan["Node Type"]).toMatch(/Scan/);
  });
});
