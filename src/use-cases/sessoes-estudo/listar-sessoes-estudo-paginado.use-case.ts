import { createPaginationParams } from '../../entities/pagination';
import type { SessaoEstudoGateway } from '../gateways/sessao-estudo.gateway';
import type { OutputBoundary } from '../ports/output-boundary';
import {
  type PaginatedSessaoEstudoOutput,
  toSessaoEstudoOutput,
} from '../ports/sessao-estudo.output';

export interface ListarSessoesEstudoPaginadoInput {
  page: number;
  size?: number;
  busca?: string;
}

export const LISTAR_SESSOES_ESTUDO_PAGINADO_INPUT_BOUNDARY = Symbol(
  'LISTAR_SESSOES_ESTUDO_PAGINADO_INPUT_BOUNDARY',
);

export interface ListarSessoesEstudoPaginadoInputBoundary {
  execute(
    input: ListarSessoesEstudoPaginadoInput,
    outputBoundary: OutputBoundary<PaginatedSessaoEstudoOutput>,
  ): Promise<void>;
}

export class ListarSessoesEstudoPaginadoInteractor
  implements ListarSessoesEstudoPaginadoInputBoundary
{
  constructor(private readonly sessaoGateway: SessaoEstudoGateway) {}

  async execute(
    input: ListarSessoesEstudoPaginadoInput,
    outputBoundary: OutputBoundary<PaginatedSessaoEstudoOutput>,
  ): Promise<void> {
    const params = createPaginationParams(input.page, input.size, input.busca);
    const resultado = await this.sessaoGateway.listarPaginado(params);

    outputBoundary.present({
      conteudo: resultado.conteudo.map((item) => toSessaoEstudoOutput(item)),
      total: resultado.total,
    });
  }
}
