export const norm = (p: string): string => p.replace(/\\/g, "/");
export const basename = (p: string): string => norm(p).split("/").pop() ?? p;
export const dirname = (p: string): string => {
  const parts = norm(p).split("/");
  parts.pop();
  const d = parts.join("/");
  return d === "" ? "/" : d;
};
export const joinPath = (a: string, b: string): string => `${norm(a).replace(/\/+$/, "")}/${b}`;
export const isInside = (dir: string, p: string): boolean => {
  const d = norm(dir).replace(/\/+$/, "") + "/";
  return norm(p).startsWith(d);
};
/** Dois caminhos referem-se ao mesmo arquivo (aceita um deles relativo). */
export const samePath = (a: string, b: string): boolean => {
  const x = norm(a);
  const y = norm(b);
  return x === y || x.endsWith("/" + y) || y.endsWith("/" + x);
};
