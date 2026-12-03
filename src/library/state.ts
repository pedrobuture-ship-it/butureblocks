import { create } from "zustand";

const KEY = "buture.library.v1";

interface Saved {
  /** última página aberta, por livro */
  last: Record<string, string>;
}

function load(): Saved {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null") as Saved | null;
    if (raw && typeof raw.last === "object" && raw.last) return { last: raw.last };
  } catch {
    /* sem armazenamento */
  }
  return { last: {} };
}

interface LibraryStore extends Saved {
  open: boolean;
  /** livro aberto no leitor; null mostra a estante */
  bookId: string | null;
  pageId: string | null;
  view: "shelf" | "reader" | "glossary";
  show: () => void;
  hide: () => void;
  toggle: () => void;
  openBook: (id: string, pageId?: string) => void;
  goPage: (pageId: string) => void;
  toShelf: () => void;
  toGlossary: () => void;
}

export const useLibrary = create<LibraryStore>((set, get) => ({
  ...load(),
  open: false,
  bookId: null,
  pageId: null,
  view: "shelf",
  show: () => set({ open: true }),
  hide: () => set({ open: false }),
  toggle: () => set({ open: !get().open }),
  openBook: (id, pageId) => set({ bookId: id, pageId: pageId ?? get().last[id] ?? null, view: "reader" }),
  goPage: (pageId) => {
    const { bookId } = get();
    const last = bookId ? { ...get().last, [bookId]: pageId } : get().last;
    set({ pageId, last });
    try {
      localStorage.setItem(KEY, JSON.stringify({ last }));
    } catch {
      /* sem armazenamento */
    }
  },
  toShelf: () => set({ view: "shelf", bookId: null, pageId: null }),
  toGlossary: () => set({ view: "glossary", bookId: null, pageId: null }),
}));
