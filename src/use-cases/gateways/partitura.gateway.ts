import type {
  PaginatedResult,
  PaginationParams,
} from '../../entities/pagination';
import type { Partitura } from '../../entities/partitura';
import type { PartituraOutput } from '../ports/partitura.output';

export const PARTITURA_GATEWAY = Symbol('PARTITURA_GATEWAY');

export interface PartituraGateway {
  listar(): Promise<PartituraOutput[]>;
  listarPaginado(
    params: PaginationParams,
  ): Promise<PaginatedResult<PartituraOutput>>;
  buscarDetalhePorId(id: number): Promise<PartituraOutput | null>;
  buscarPorId(id: number): Promise<Partitura | null>;
  existePorId(id: number): Promise<boolean>;
  possuiSessoesVinculadas(id: number): Promise<boolean>;
  salvar(partitura: Partitura): Promise<PartituraOutput>;
  excluir(id: number): Promise<void>;
}
