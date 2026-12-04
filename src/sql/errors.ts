// Erros do PostgreSQL em linguagem de gente, a partir do SQLSTATE.
import type { SqlErr } from "./types";

export interface Friendly {
  title: string;
  tip?: string;
}

const first = (m: string): string => /"([^"]+)"/.exec(m)?.[1] ?? "";

export function friendlyError(e: SqlErr, lang: "pt" | "en"): Friendly {
  const pt = lang === "pt";
  const w = first(e.message);
  const hint = e.hint ? (/"([^"]+)"/.exec(e.hint)?.[1] ?? "") : "";
  const maybe = hint ? (pt ? ` Talvez você quis dizer "${hint}".` : ` Maybe you meant "${hint}".`) : "";
  switch (e.code) {
    case "42601":
      return {
        title: pt ? `Erro de sintaxe${w ? ` perto de "${w}"` : ""}.` : `Syntax error${w ? ` near "${w}"` : ""}.`,
        tip: pt ? "Confira vírgulas sobrando ou faltando, parênteses, aspas e a ordem das cláusulas (SELECT, FROM, WHERE, GROUP BY, ORDER BY)." : "Check for extra or missing commas, parentheses, quotes and the order of the clauses (SELECT, FROM, WHERE, GROUP BY, ORDER BY).",
      };
    case "42703":
      return { title: pt ? `A coluna "${w}" não existe aí.${maybe}` : `The column "${w}" does not exist there.${maybe}`, tip: pt ? "Veja os nomes no painel de esquema." : "See the names in the schema panel." };
    case "42P01":
      return { title: pt ? `A tabela "${w}" não existe.${maybe}` : `The table "${w}" does not exist.${maybe}`, tip: pt ? "Veja as tabelas no painel de esquema; crie a tabela antes de usá-la." : "See the tables in the schema panel; create the table before using it." };
    case "42803":
      return {
        title: pt ? `"${w}" aparece no SELECT, mas não está no GROUP BY nem dentro de uma agregação.` : `"${w}" appears in SELECT but is not in GROUP BY or inside an aggregate.`,
        tip: pt ? "Com GROUP BY, toda coluna do SELECT precisa estar no GROUP BY ou dentro de COUNT, SUM, AVG, MIN ou MAX." : "With GROUP BY, every SELECT column must be in GROUP BY or inside COUNT, SUM, AVG, MIN or MAX.",
      };
    case "42702":
      return { title: pt ? `A coluna "${w}" é ambígua: existe em mais de uma tabela.` : `The column "${w}" is ambiguous: it exists in more than one table.`, tip: pt ? "Escreva tabela.coluna (ou o apelido: c.nome)." : "Write table.column (or the alias: c.name)." };
    case "42883":
      return { title: pt ? "Essa função ou operador não existe para esses tipos." : "That function or operator does not exist for those types.", tip: pt ? "Confira os tipos dos valores; às vezes falta um CAST (valor::integer)." : "Check the value types; sometimes a CAST is missing (value::integer)." };
    case "42804":
      return { title: pt ? "Os tipos não combinam." : "The types do not match.", tip: e.message };
    case "42P07":
      return { title: pt ? `"${w}" já existe.` : `"${w}" already exists.`, tip: pt ? "Use DROP ou CREATE … IF NOT EXISTS, ou o botão Restaurar banco." : "Use DROP or CREATE … IF NOT EXISTS, or the Restore database button." };
    case "42501":
      return { title: pt ? "Permissão negada." : "Permission denied.", tip: pt ? "O papel atual não tem esse privilégio (GRANT)." : "The current role lacks that privilege (GRANT)." };
    case "23505":
      return { title: pt ? "Valor duplicado numa coluna que não aceita repetição (PRIMARY KEY ou UNIQUE)." : "Duplicate value in a column that does not allow repeats (PRIMARY KEY or UNIQUE).", tip: e.detail };
    case "23503":
      return { title: pt ? "Chave estrangeira violada: o valor não existe na tabela referenciada (ou ainda é referenciado)." : "Foreign key violated: the value is missing from the referenced table (or still referenced).", tip: e.detail };
    case "23502":
      return { title: pt ? `A coluna "${w}" não aceita NULL.` : `The column "${w}" does not accept NULL.`, tip: pt ? "Informe um valor para ela no INSERT." : "Give it a value in the INSERT." };
    case "23514":
      return { title: pt ? "Uma regra CHECK foi violada." : "A CHECK constraint was violated.", tip: e.detail ?? e.message };
    case "21000":
      return { title: pt ? "A subconsulta devolveu mais de uma linha onde só cabe uma." : "The subquery returned more than one row where one is expected.", tip: pt ? "Use IN, ANY ou EXISTS, ou limite a subconsulta." : "Use IN, ANY or EXISTS, or limit the subquery." };
    case "22012":
      return { title: pt ? "Divisão por zero." : "Division by zero.", tip: pt ? "Proteja o divisor com NULLIF(x, 0)." : "Guard the divisor with NULLIF(x, 0)." };
    case "22P02":
      return { title: pt ? "Valor com formato inválido para o tipo da coluna." : "Value has an invalid format for the column type.", tip: e.message };
    case "40P01":
      return { title: pt ? "Deadlock: duas transações esperavam uma pela outra." : "Deadlock: two transactions were waiting for each other." };
    case "40001":
      return { title: pt ? "Falha de serialização: a transação precisa ser repetida." : "Serialization failure: the transaction must be retried." };
    case "25P02":
      return { title: pt ? "A transação falhou antes; só ROLLBACK é aceito agora." : "The transaction failed earlier; only ROLLBACK is accepted now.", tip: "ROLLBACK;" };
    case "2BP01":
      return { title: pt ? "Não dá para apagar: outros objetos dependem disso." : "Cannot drop: other objects depend on it.", tip: pt ? "Use DROP … CASCADE com cuidado." : "Use DROP … CASCADE with care." };
    case "57014":
      return { title: pt ? "A consulta demorou demais e foi interrompida (mais de 8 segundos)." : "The query took too long and was stopped (over 8 seconds).", tip: pt ? "Procure uma recursão sem fim, um produto cartesiano (junção sem condição) ou falta de índice." : "Look for an endless recursion, a cartesian product (join without condition) or a missing index." };
    default:
      return { title: e.message, ...(e.detail ? { tip: e.detail } : {}) };
  }
}
