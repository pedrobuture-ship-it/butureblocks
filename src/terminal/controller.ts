export interface TermCtl {
  size: () => { cols: number; rows: number };
  reset: () => void;
  write: (s: string) => void;
  focus: () => void;
  text: () => string;
}

let ctl: TermCtl | null = null;
// O xterm carrega sob demanda; o que chegar antes disso fica aqui e é reproduzido ao ficar pronto.
let queued: ({ reset: true } | { data: string })[] = [];

export const setTermCtl = (c: TermCtl | null): void => {
  ctl = c;
  if (c) {
    for (const q of queued) {
      if ("reset" in q) c.reset();
      else c.write(q.data);
    }
    queued = [];
  }
};

const pending: TermCtl = {
  size: () => ({ cols: 100, rows: 24 }),
  reset: () => {
    queued = [{ reset: true }];
  },
  write: (data) => {
    queued.push({ data });
  },
  focus: () => undefined,
  text: () => "",
};

export const termCtl = (): TermCtl => ctl ?? pending;
