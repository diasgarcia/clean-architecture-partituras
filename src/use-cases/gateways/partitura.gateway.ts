import type {
  PaginatedResult,
  PaginationParams,
} from '../../entities/pagination';
import type { Partitura } from '../../entities/partitura';

export const PARTITURA_GATEWAY = Symbol('PARTITURA_GATEWAY');

export interface PartituraGateway {
  listar(): Promise<Partitura[]>;
  listarPaginado(params: PaginationParams): Promise<PaginatedResult<Partitura>>;
  buscarPorId(id: number): Promise<Partitura | null>;
  existePorId(id: number): Promise<boolean>;
  possuiSessoesVinculadas(id: number): Promise<boolean>;
  salvar(partitura: Partitura): Promise<Partitura>;
  excluir(id: number): Promise<void>;
}
