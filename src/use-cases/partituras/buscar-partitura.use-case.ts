import { EntityNotFoundError } from '../../entities/errors';
import type { PartituraGateway } from '../gateways/partitura.gateway';
import type { OutputBoundary } from '../ports/output-boundary';
import {
  type PartituraOutput,
  toPartituraOutput,
} from '../ports/partitura.output';

export const BUSCAR_PARTITURA_INPUT_BOUNDARY = Symbol(
  'BUSCAR_PARTITURA_INPUT_BOUNDARY',
);

export interface BuscarPartituraInputBoundary {
  execute(
    id: number,
    outputBoundary: OutputBoundary<PartituraOutput>,
  ): Promise<void>;
}

export class BuscarPartituraInteractor implements BuscarPartituraInputBoundary {
  constructor(private readonly partituraGateway: PartituraGateway) {}

  async execute(
    id: number,
    outputBoundary: OutputBoundary<PartituraOutput>,
  ): Promise<void> {
    const partitura = await this.partituraGateway.buscarPorId(id);
    if (!partitura) {
      throw new EntityNotFoundError('Partitura não encontrada');
    }

    outputBoundary.present(toPartituraOutput(partitura));
  }
}
