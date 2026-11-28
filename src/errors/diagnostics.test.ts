import { describe, expect, it } from "vitest";
import { parseCompilerOutput, summarize } from "./diagnostics";

const SEMI = "semi.c:3:14: error: expected ';' before 'return'\n";
const IMPLICIT = `implicit.c:2:2: error: implicit declaration of function 'printf' [-Wimplicit-function-declaration]
implicit.c:1:1: note: include '<stdio.h>' or provide a declaration of 'printf'
implicit.c:2:2: warning: incompatible implicit declaration of built-in function 'printf' [-Wbuiltin-declaration-mismatch]
implicit.c:2:2: note: include '<stdio.h>' or provide a declaration of 'printf'
`;
const FMT = `fmt.c:4:11: warning: format '%d' expects argument of type 'int', but argument 2 has type 'double' [-Wformat=]
fmt.c:5:10: warning: format '%d' expects argument of type 'int *', but argument 2 has type 'int' [-Wformat=]
fmt.c:6:14: warning: format '%d' expects a matching 'int' argument [-Wformat=]
`;
const LINK = `/usr/bin/ld: /tmp/ccTiwWV1.o: in function \`main':
link.c:(.text+0x5): undefined reference to \`foo'
collect2: error: ld returned 1 exit status
`;

describe("parseCompilerOutput", () => {
  it("translates a missing semicolon in pt", () => {
    const [d] = parseCompilerOutput(SEMI, "pt");
    expect(d).toMatchObject({ line: 3, col: 14, severity: "error" });
    expect(d?.friendly?.title).toContain("Faltou um `;` no fim da linha 3");
  });
  it("translates in english", () => {
    const [d] = parseCompilerOutput(SEMI, "en");
    expect(d?.friendly?.title).toContain("Missing `;`");
  });
  it("suggests the right header and attaches notes", () => {
    const ds = parseCompilerOutput(IMPLICIT, "pt");
    expect(ds).toHaveLength(2);
    expect(ds[0]?.friendly?.tip).toContain("#include <stdio.h>");
    expect(ds[0]?.notes[0]).toContain("stdio.h");
    expect(ds[0]?.flag).toBe("-Wimplicit-function-declaration");
  });
  it("distinguishes scanf without & from wrong format", () => {
    const ds = parseCompilerOutput(FMT, "pt");
    expect(ds[0]?.friendly?.title).toContain("não combina");
    expect(ds[1]?.friendly?.title).toContain("Faltou o `&`");
    expect(ds[2]?.friendly?.title).toContain("Faltou um valor");
  });
  it("parses linker errors", () => {
    const ds = parseCompilerOutput(LINK, "pt");
    expect(ds).toHaveLength(1);
    expect(ds[0]).toMatchObject({ file: "link.c", line: 0, severity: "error" });
    expect(ds[0]?.friendly?.title).toContain("foo");
  });
  it("summarizes", () => {
    expect(summarize(parseCompilerOutput(FMT + SEMI))).toEqual({ errors: 1, warnings: 3 });
  });
  it("leaves unknown messages untranslated", () => {
    const [d] = parseCompilerOutput("a.c:1:1: error: algo muito raro aqui\n");
    expect(d?.friendly).toBeUndefined();
  });
});
