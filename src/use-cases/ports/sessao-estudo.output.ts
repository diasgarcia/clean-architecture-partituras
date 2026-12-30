import type { PaginatedResult } from '../../entities/pagination';

export interface SessaoEstudoOutput {
  id: number;
  partituraId: number;
  partituraTitulo: string | null;
  compositorNome: string | null;
  data: string;
  minutos: number;
  observacoes: string | null;
}

export type PaginatedSessaoEstudoOutput = PaginatedResult<SessaoEstudoOutput>;

export interface TotalMinutosPartituraOutput {
  partituraId: number;
  totalMinutos: number;
}
