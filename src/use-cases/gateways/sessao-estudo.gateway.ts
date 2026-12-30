import type {
  PaginatedResult,
  PaginationParams,
} from '../../entities/pagination';
import type { SessaoEstudo } from '../../entities/sessao-estudo';

export const SESSAO_ESTUDO_GATEWAY = Symbol('SESSAO_ESTUDO_GATEWAY');

export interface SessaoEstudoGateway {
  listar(): Promise<SessaoEstudo[]>;
  listarPaginado(
    params: PaginationParams,
  ): Promise<PaginatedResult<SessaoEstudo>>;
  buscarPorId(id: number): Promise<SessaoEstudo | null>;
  buscarPorCompositor(compositorId: number): Promise<SessaoEstudo[]>;
  totalMinutosPorPartitura(partituraId: number): Promise<number>;
  salvar(sessao: SessaoEstudo): Promise<SessaoEstudo>;
  excluir(id: number): Promise<void>;
}
