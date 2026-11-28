import { create } from "zustand";

export interface ConfirmReq {
  text: string;
  ok: string;
  cancel: string;
  danger: boolean;
  resolve: (v: boolean) => void;
}

export const useConfirm = create<{ req: ConfirmReq | null }>(() => ({ req: null }));

/** Pergunta dentro do app (no lugar da caixa de diálogo do sistema). Resolve `true` se a pessoa confirmar. */
export function askConfirm(text: string, o: { ok: string; cancel: string; danger?: boolean }): Promise<boolean> {
  return new Promise((resolve) => {
    // uma pergunta nova cancela a anterior, para ninguém ficar esperando
    useConfirm.getState().req?.resolve(false);
    useConfirm.setState({ req: { text, ok: o.ok, cancel: o.cancel, danger: o.danger ?? false, resolve } });
  });
}
