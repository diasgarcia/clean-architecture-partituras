import { createPaginationParams } from '../../entities/pagination';
import type { CompositorGateway } from '../gateways/compositor.gateway';
import {
  type PaginatedCompositorOutput,
  toCompositorOutput,
} from '../ports/compositor.output';
import type { OutputBoundary } from '../ports/output-boundary';

export interface ListarCompositoresPaginadoInput {
  page: number;
  size?: number;
  busca?: string;
}

export const LISTAR_COMPOSITORES_PAGINADO_INPUT_BOUNDARY = Symbol(
  'LISTAR_COMPOSITORES_PAGINADO_INPUT_BOUNDARY',
);

export interface ListarCompositoresPaginadoInputBoundary {
  execute(
    input: ListarCompositoresPaginadoInput,
    outputBoundary: OutputBoundary<PaginatedCompositorOutput>,
  ): Promise<void>;
}

export class ListarCompositoresPaginadoInteractor
  implements ListarCompositoresPaginadoInputBoundary
{
  constructor(private readonly compositorGateway: CompositorGateway) {}

  async execute(
    input: ListarCompositoresPaginadoInput,
    outputBoundary: OutputBoundary<PaginatedCompositorOutput>,
  ): Promise<void> {
    const params = createPaginationParams(input.page, input.size, input.busca);
    const resultado = await this.compositorGateway.listarPaginado(params);

    outputBoundary.present({
      conteudo: resultado.conteudo.map((item) => toCompositorOutput(item)),
      total: resultado.total,
    });
  }
}
