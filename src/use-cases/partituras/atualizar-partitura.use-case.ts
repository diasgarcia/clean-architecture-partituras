import type { Dificuldade } from '../../entities/dificuldade';
import { EntityNotFoundError } from '../../entities/errors';
import type { CompositorGateway } from '../gateways/compositor.gateway';
import type { PartituraGateway } from '../gateways/partitura.gateway';
import type { OutputBoundary } from '../ports/output-boundary';
import {
  type PartituraOutput,
  toPartituraOutput,
} from '../ports/partitura.output';

export interface AtualizarPartituraInput {
  id: number;
  titulo: string;
  instrumento?: string | null;
  dificuldade?: Dificuldade | null;
  status?: string | null;
  caminhoPdf?: string | null;
  compositorId: number;
}

export const ATUALIZAR_PARTITURA_INPUT_BOUNDARY = Symbol(
  'ATUALIZAR_PARTITURA_INPUT_BOUNDARY',
);

export interface AtualizarPartituraInputBoundary {
  execute(
    input: AtualizarPartituraInput,
    outputBoundary: OutputBoundary<PartituraOutput>,
  ): Promise<void>;
}

export class AtualizarPartituraInteractor
  implements AtualizarPartituraInputBoundary
{
  constructor(
    private readonly partituraGateway: PartituraGateway,
    private readonly compositorGateway: CompositorGateway,
  ) {}

  async execute(
    input: AtualizarPartituraInput,
    outputBoundary: OutputBoundary<PartituraOutput>,
  ): Promise<void> {
    const partitura = await this.partituraGateway.buscarPorId(input.id);
    if (!partitura) {
      throw new EntityNotFoundError('Partitura não encontrada');
    }

    const compositorExiste = await this.compositorGateway.existePorId(
      input.compositorId,
    );
    if (!compositorExiste) {
      throw new EntityNotFoundError('Compositor não encontrado');
    }

    partitura.atualizar({
      titulo: input.titulo,
      instrumento: input.instrumento,
      dificuldade: input.dificuldade,
      status: input.status,
      caminhoPdf: input.caminhoPdf,
      compositorId: input.compositorId,
    });

    const atualizada = await this.partituraGateway.salvar(partitura);
    outputBoundary.present(toPartituraOutput(atualizada));
  }
}
