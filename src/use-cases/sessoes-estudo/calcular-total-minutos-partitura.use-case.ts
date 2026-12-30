import { EntityNotFoundError } from '../../entities/errors';
import type { PartituraGateway } from '../gateways/partitura.gateway';
import type { SessaoEstudoGateway } from '../gateways/sessao-estudo.gateway';
import type { OutputBoundary } from '../ports/output-boundary';
import type { TotalMinutosPartituraOutput } from '../ports/sessao-estudo.output';

export const CALCULAR_TOTAL_MINUTOS_PARTITURA_INPUT_BOUNDARY = Symbol(
  'CALCULAR_TOTAL_MINUTOS_PARTITURA_INPUT_BOUNDARY',
);

export interface CalcularTotalMinutosPartituraInputBoundary {
  execute(
    partituraId: number,
    outputBoundary: OutputBoundary<TotalMinutosPartituraOutput>,
  ): Promise<void>;
}

export class CalcularTotalMinutosPartituraInteractor
  implements CalcularTotalMinutosPartituraInputBoundary
{
  constructor(
    private readonly sessaoGateway: SessaoEstudoGateway,
    private readonly partituraGateway: PartituraGateway,
  ) {}

  async execute(
    partituraId: number,
    outputBoundary: OutputBoundary<TotalMinutosPartituraOutput>,
  ): Promise<void> {
    const existe = await this.partituraGateway.existePorId(partituraId);
    if (!existe) {
      throw new EntityNotFoundError('Partitura não encontrada');
    }

    const totalMinutos =
      await this.sessaoGateway.totalMinutosPorPartitura(partituraId);
    outputBoundary.present({ partituraId, totalMinutos });
  }
}
