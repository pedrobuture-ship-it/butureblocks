import type { Track } from "@/learn/types";
import { track } from "./h";
import { bd1, bd2, bd3, bd4, bd5, bd6 } from "./bd1";
import { bd7, bd8, bd9, bd10, bd11 } from "./bd2";
import { bd12, bd13, bd14, bd15, bd16 } from "./bd3";
import { mo1, mo2, mo3, mo4, mo5, mo6, mo7, mo8, mo9, mo10 } from "./modelagem";
import { sg1, sg2, sg3, sg4, sg5, sg6, sg7, sg8, sg9, sg10 } from "./sgbd";

const bd = track(
  "sql-bd",
  ["Banco de Dados I e II", "Databases I and II"],
  ["Do primeiro SELECT às consultas complexas: filtros, junções, subconsultas, DDL, DML, visões, CTEs, funções de janela e gatilhos, num PostgreSQL de verdade.", "From the first SELECT to complex queries: filters, joins, subqueries, DDL, DML, views, CTEs, window functions and triggers, on a real PostgreSQL."],
  [bd1, bd2, bd3, bd4, bd5, bd6, bd7, bd8, bd9, bd10, bd11, bd12, bd13, bd14, bd15, bd16],
);

const sgbd = track(
  "sql-sgbd",
  ["Sistemas Gerenciadores de Banco de Dados", "Database management systems"],
  ["Como um SGBD funciona por dentro e como se administra: armazenamento, MVCC, índices, plano de execução, otimização, transações, concorrência, recuperação e controle de acesso.", "How a DBMS works inside and how it is run: storage, MVCC, indexes, execution plans, tuning, transactions, concurrency, recovery and access control."],
  [sg1, sg2, sg3, sg4, sg5, sg6, sg7, sg8, sg9, sg10],
);

const modelagem = track(
  "sql-modelagem",
  ["Projeto e Modelagem de Banco de Dados", "Database design and modeling"],
  ["Das regras de negócio ao diagrama (MER e DER) e ao script SQL: entidades, relacionamentos, mapeamento, normalização e um projeto final.", "From business rules to the diagram (ER and ERD) and the SQL script: entities, relationships, mapping, normalization and a final project."],
  [mo1, mo2, mo3, mo4, mo5, mo6, mo7, mo8, mo9, mo10],
);

export const SQL_TRACKS: Track[] = [bd, sgbd, modelagem];
