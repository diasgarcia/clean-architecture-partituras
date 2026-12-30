import type { Dificuldade } from '../../entities/dificuldade';
import type { PaginatedResult } from '../../entities/pagination';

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
