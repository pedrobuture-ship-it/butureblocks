// @vitest-environment node
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { runWithInput } from "@/lib/test-run";
import { MISSIONS, sameOutput } from "./missions";

/** Soluções de referência: provam que os testes de cada missão são resolvíveis. */
const SOLUTIONS: Record<string, string> = {
  "m01-first-access": `#include <stdio.h>\nint main(void){printf("ACCESS GRANTED\\n");return 0;}`,
  "m02-double": `#include <stdio.h>\nint main(void){int n;scanf("%d",&n);printf("%d\\n",n*2);return 0;}`,
  "m03-parity": `#include <stdio.h>\nint main(void){int n;scanf("%d",&n);puts(n%2==0?"PAR":"IMPAR");return 0;}`,
  "m04-countdown": `#include <stdio.h>\nint main(void){int n;scanf("%d",&n);for(int i=n;i>=1;i--)printf("%d\\n",i);puts("BOOM");return 0;}`,
  "m05-traffic-sum": `#include <stdio.h>\nint main(void){int n,x,s=0;scanf("%d",&n);while(n--){scanf("%d",&x);s+=x;}printf("%d\\n",s);return 0;}`,
  "m06-biggest-packet": `#include <stdio.h>\nint main(void){int n,x,m;scanf("%d %d",&n,&m);for(int i=1;i<n;i++){scanf("%d",&x);if(x>m)m=x;}printf("%d\\n",m);return 0;}`,
  "m07-factorial": `#include <stdio.h>\nint main(void){int n;long f=1;scanf("%d",&n);for(int i=2;i<=n;i++)f*=i;printf("%ld\\n",f);return 0;}`,
  "m08-reverse": `#include <stdio.h>\n#include <string.h>\nint main(void){char s[101];scanf("%100s",s);for(int i=(int)strlen(s)-1;i>=0;i--)putchar(s[i]);putchar(10);return 0;}`,
  "m09-prime": `#include <stdio.h>\nint main(void){int n,p=1;scanf("%d",&n);for(int i=2;i*i<=n;i++)if(n%i==0)p=0;puts(p?"PRIMO":"COMPOSTO");return 0;}`,
  "m10-fibonacci": `#include <stdio.h>\nint main(void){int n;long a=1,b=1;scanf("%d",&n);for(int i=0;i<n;i++){printf(i?" %ld":"%ld",a);long t=a+b;a=b;b=t;}putchar(10);return 0;}`,
  "m11-caesar": `#include <stdio.h>\nint main(void){int k;char s[101];scanf("%d %100s",&k,s);for(char*p=s;*p;p++)putchar((*p-'a'+k)%26+'a');putchar(10);return 0;}`,
};

describe("missions", () => {
  it("has a reference solution for every mission", () => {
    expect(Object.keys(SOLUTIONS).sort()).toEqual(MISSIONS.map((m) => m.id).sort());
  });
  const dir = mkdtempSync(join(tmpdir(), "buture-missions-"));
  for (const m of MISSIONS) {
    it(`${m.id} reference solution passes all tests`, () => {
      const src = join(dir, `${m.id}.c`);
      const exe = join(dir, m.id);
      writeFileSync(src, SOLUTIONS[m.id] ?? "");
      execFileSync("gcc", [src, "-o", exe]);
      for (const t of m.tests) {
        const out = runWithInput(exe, t.input);
        expect(sameOutput(out, t.expected), `${m.id} input=${JSON.stringify(t.input)} got=${JSON.stringify(out)}`).toBe(true);
      }
    });
  }
  it("starter stubs do NOT already pass (no free XP)", () => {
    for (const m of MISSIONS) {
      const src = join(dir, `starter-${m.id}.c`);
      const exe = join(dir, `starter-${m.id}`);
      writeFileSync(src, m.starter.pt);
      execFileSync("gcc", [src, "-o", exe]); // o starter precisa compilar
      const allPass = m.tests.every((t) => sameOutput(runWithInput(exe, t.input), t.expected));
      expect(allPass, `${m.id} starter já passa nos testes`).toBe(false);
    }
  });
  it("sameOutput ignores trailing whitespace only", () => {
    expect(sameOutput("a \nb\n\n", "a\nb")).toBe(true);
    expect(sameOutput("a b", "a  b")).toBe(false);
  });
});
