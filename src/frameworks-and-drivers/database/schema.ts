import {
  bigint,
  bigserial,
  date,
  integer,
  pgTable,
  varchar,
} from 'drizzle-orm/pg-core';

export const compositoresTable = pgTable('compositores', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),
  nome: varchar('nome', { length: 255 }).notNull(),
  anoNascimento: integer('ano_nascimento'),
  anoFalecimento: integer('ano_falecimento'),
});

export const partiturasTable = pgTable('partituras', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),
  titulo: varchar('titulo', { length: 255 }).notNull(),
  instrumento: varchar('instrumento', { length: 255 }),
  dificuldade: varchar('dificuldade', { length: 50 }),
  status: varchar('status', { length: 100 }),
  caminhoPdf: varchar('caminho_pdf', { length: 500 }),
  compositorId: bigint('compositor_id', { mode: 'number' }).notNull(),
});

export const sessoesEstudoTable = pgTable('sessoes_estudo', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),
  partituraId: bigint('partitura_id', { mode: 'number' }).notNull(),
  data: date('data', { mode: 'string' }).notNull(),
  minutos: integer('minutos').notNull(),
  observacoes: varchar('observacoes', { length: 1000 }),
});

export type CompositorRow = typeof compositoresTable.$inferSelect;
