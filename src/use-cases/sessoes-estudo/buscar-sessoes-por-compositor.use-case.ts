import { EntityNotFoundError } from '../../entities/errors';
import type { CompositorGateway } from '../gateways/compositor.gateway';
import type { SessaoEstudoGateway } from '../gateways/sessao-estudo.gateway';
import type { OutputBoundary } from '../ports/output-boundary';
import {
  type SessaoEstudoOutput,
  toSessaoEstudoOutput,
} from '../ports/sessao-estudo.output';

export const BUSCAR_SESSOES_POR_COMPOSITOR_INPUT_BOUNDARY = Symbol(
  'BUSCAR_SESSOES_POR_COMPOSITOR_INPUT_BOUNDARY',
);

export interface BuscarSessoesPorCompositorInputBoundary {
  execute(
    compositorId: number,
    outputBoundary: OutputBoundary<SessaoEstudoOutput[]>,
  ): Promise<void>;
}

export class BuscarSessoesPorCompositorInteractor
  implements BuscarSessoesPorCompositorInputBoundary
{
  constructor(
    private readonly sessaoGateway: SessaoEstudoGateway,
    private readonly compositorGateway: CompositorGateway,
  ) {}

  async execute(
    compositorId: number,
    outputBoundary: OutputBoundary<SessaoEstudoOutput[]>,
  ): Promise<void> {
    const existe = await this.compositorGateway.existePorId(compositorId);
    if (!existe) {
      throw new EntityNotFoundError('Compositor não encontrado');
    }

    const sessoes = await this.sessaoGateway.buscarPorCompositor(compositorId);
    outputBoundary.present(sessoes.map((item) => toSessaoEstudoOutput(item)));
  }
}
