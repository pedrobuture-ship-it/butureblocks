// Roteia eventos do PTY para o terminal. Guarda saída que chega antes de o
// terminal "reivindicar" a sessão (programas rápidos terminam antes do invoke voltar).
import { events, type PtyExit } from "./api";

type Sink = { data: (s: string) => void; exit: (e: PtyExit) => void };

const buffers = new Map<number, string[]>();
const exits = new Map<number, PtyExit>();
const sinks = new Map<number, Sink>();
let started = false;

export function startHub(): void {
  if (started) return;
  started = true;
  void events.ptyData(({ id, data }) => {
    const sink = sinks.get(id);
    if (sink) sink.data(data);
    else {
      const b = buffers.get(id) ?? [];
      b.push(data);
      buffers.set(id, b);
    }
  });
  void events.ptyExit((e) => {
    const sink = sinks.get(e.id);
    if (sink) sink.exit(e);
    else exits.set(e.id, e);
  });
}

/** Liga um consumidor a uma sessão, reproduzindo o que já chegou. */
export function claim(id: number, sink: Sink): () => void {
  sinks.set(id, sink);
  for (const chunk of buffers.get(id) ?? []) sink.data(chunk);
  buffers.delete(id);
  const ex = exits.get(id);
  if (ex) {
    exits.delete(id);
    sink.exit(ex);
  }
  return () => {
    if (sinks.get(id) === sink) sinks.delete(id);
  };
}
