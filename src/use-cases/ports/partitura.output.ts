import type { Dificuldade } from '../../entities/dificuldade';
import type { PaginatedResult } from '../../entities/pagination';
import type { Partitura } from '../../entities/partitura';

export interface PartituraOutput {
  id: number;
  titulo: string;
  instrumento: string | null;
  dificuldade: Dificuldade | null;
  status: string | null;
  caminhoPdf: string | null;
  compositorId: number;
  compositorNome: string | null;
}

export type PaginatedPartituraOutput = PaginatedResult<PartituraOutput>;

export function toPartituraOutput(partitura: Partitura): PartituraOutput {
  if (partitura.id === null) {
    throw new Error('Partitura não persistida não pode gerar Output');
  }

  return {
    id: partitura.id,
    titulo: partitura.titulo,
    instrumento: partitura.instrumento,
    dificuldade: partitura.dificuldade,
    status: partitura.status,
    caminhoPdf: partitura.caminhoPdf,
    compositorId: partitura.compositorId,
    compositorNome: partitura.compositorNome,
  };
}
