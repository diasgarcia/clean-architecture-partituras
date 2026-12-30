import type {
  PaginatedResult,
  PaginationParams,
} from '../../entities/pagination';
import type { SessaoEstudo } from '../../entities/sessao-estudo';
import type { SessaoEstudoOutput } from '../ports/sessao-estudo.output';

export const SESSAO_ESTUDO_GATEWAY = Symbol('SESSAO_ESTUDO_GATEWAY');

export interface SessaoEstudoGateway {
  listar(): Promise<SessaoEstudoOutput[]>;
  listarPaginado(
    params: PaginationParams,
  ): Promise<PaginatedResult<SessaoEstudoOutput>>;
  buscarDetalhePorId(id: number): Promise<SessaoEstudoOutput | null>;
  buscarPorId(id: number): Promise<SessaoEstudo | null>;
  buscarPorCompositor(compositorId: number): Promise<SessaoEstudoOutput[]>;
  totalMinutosPorPartitura(partituraId: number): Promise<number>;
  salvar(sessao: SessaoEstudo): Promise<SessaoEstudoOutput>;
  excluir(id: number): Promise<void>;
}
