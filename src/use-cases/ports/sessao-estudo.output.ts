import type { PaginatedResult } from '../../entities/pagination';
import type { SessaoEstudo } from '../../entities/sessao-estudo';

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

export function toSessaoEstudoOutput(
  sessao: SessaoEstudo,
): SessaoEstudoOutput {
  if (sessao.id === null) {
    throw new Error('Sessão de estudo não persistida não pode gerar Output');
  }

  return {
    id: sessao.id,
    partituraId: sessao.partituraId,
    partituraTitulo: sessao.partituraTitulo,
    compositorNome: sessao.compositorNome,
    data: sessao.data,
    minutos: sessao.minutos,
    observacoes: sessao.observacoes,
  };
}
