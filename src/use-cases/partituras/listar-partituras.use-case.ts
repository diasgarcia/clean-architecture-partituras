import type { PartituraGateway } from '../gateways/partitura.gateway';
import type { OutputBoundary } from '../ports/output-boundary';
import {
  type PartituraOutput,
  toPartituraOutput,
} from '../ports/partitura.output';

export const LISTAR_PARTITURAS_INPUT_BOUNDARY = Symbol(
  'LISTAR_PARTITURAS_INPUT_BOUNDARY',
);

export interface ListarPartiturasInputBoundary {
  execute(outputBoundary: OutputBoundary<PartituraOutput[]>): Promise<void>;
}

export class ListarPartiturasInteractor
  implements ListarPartiturasInputBoundary
{
  constructor(private readonly partituraGateway: PartituraGateway) {}

  async execute(
    outputBoundary: OutputBoundary<PartituraOutput[]>,
  ): Promise<void> {
    const partituras = await this.partituraGateway.listar();
    outputBoundary.present(partituras.map((item) => toPartituraOutput(item)));
  }
}
