import { createPaginationParams } from '../../entities/pagination';
import type { PartituraGateway } from '../gateways/partitura.gateway';
import type { OutputBoundary } from '../ports/output-boundary';
import {
  type PaginatedPartituraOutput,
  toPartituraOutput,
} from '../ports/partitura.output';

export interface ListarPartiturasPaginadoInput {
  page: number;
  size?: number;
  busca?: string;
}

export const LISTAR_PARTITURAS_PAGINADO_INPUT_BOUNDARY = Symbol(
  'LISTAR_PARTITURAS_PAGINADO_INPUT_BOUNDARY',
);

export interface ListarPartiturasPaginadoInputBoundary {
  execute(
    input: ListarPartiturasPaginadoInput,
    outputBoundary: OutputBoundary<PaginatedPartituraOutput>,
  ): Promise<void>;
}

export class ListarPartiturasPaginadoInteractor
  implements ListarPartiturasPaginadoInputBoundary
{
  constructor(private readonly partituraGateway: PartituraGateway) {}

  async execute(
    input: ListarPartiturasPaginadoInput,
    outputBoundary: OutputBoundary<PaginatedPartituraOutput>,
  ): Promise<void> {
    const params = createPaginationParams(input.page, input.size, input.busca);
    const resultado = await this.partituraGateway.listarPaginado(params);

    outputBoundary.present({
      conteudo: resultado.conteudo.map((item) => toPartituraOutput(item)),
      total: resultado.total,
    });
  }
}
