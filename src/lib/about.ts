import { openUrl } from "@tauri-apps/plugin-opener";

/** Quem fez o ButureBlocks e como falar com a pessoa. */
export const AUTHOR = {
  name: "Pedro Buture",
  github: "pedrobuture-ship-it",
  githubUrl: "https://github.com/pedrobuture-ship-it",
  email: "pedrobuture@gmail.com",
  /** portfólio do criador */
  portfolio: "buture.bmfactorycode.com.br",
  portfolioUrl: "https://buture.bmfactorycode.com.br",
  /** chave Pix (aleatória) para apoiar o projeto */
  pix: "853777c5-b781-47fc-97b7-9238093c640f",
  /** Pix "copia e cola" estático (sem valor): é o conteúdo do QR Code */
  pixCode: "00020101021126580014br.gov.bcb.pix0136853777c5-b781-47fc-97b7-9238093c640f5204000053039865802BR5912PEDRO BUTURE6006BRASIL62070503***630436EC",
  photo: "/pedro.jpg",
};

/** Abre um link no navegador (ou o programa de e-mail). Fora do app (testes, navegador) não faz nada. */
export async function openExternal(url: string): Promise<boolean> {
  try {
    await openUrl(url);
    return true;
  } catch {
    return false;
  }
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
