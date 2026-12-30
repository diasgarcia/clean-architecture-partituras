import type { Compositor } from '../../entities/compositor';
import type {
  PaginatedResult,
  PaginationParams,
} from '../../entities/pagination';

export const COMPOSITOR_GATEWAY = Symbol('COMPOSITOR_GATEWAY');

export interface CompositorGateway {
  listar(): Promise<Compositor[]>;
  listarPaginado(params: PaginationParams): Promise<PaginatedResult<Compositor>>;
  buscarPorId(id: number): Promise<Compositor | null>;
  existePorId(id: number): Promise<boolean>;
  possuiPartiturasVinculadas(id: number): Promise<boolean>;
  salvar(compositor: Compositor): Promise<Compositor>;
  excluir(id: number): Promise<void>;
}
