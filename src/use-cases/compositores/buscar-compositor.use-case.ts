import { EntityNotFoundError } from '../../entities/errors';
import type { CompositorGateway } from '../gateways/compositor.gateway';
import {
  type CompositorOutput,
  toCompositorOutput,
} from '../ports/compositor.output';
import type { OutputBoundary } from '../ports/output-boundary';

export const BUSCAR_COMPOSITOR_INPUT_BOUNDARY = Symbol(
  'BUSCAR_COMPOSITOR_INPUT_BOUNDARY',
);

export interface BuscarCompositorInputBoundary {
  execute(
    id: number,
    outputBoundary: OutputBoundary<CompositorOutput>,
  ): Promise<void>;
}

export class BuscarCompositorInteractor
  implements BuscarCompositorInputBoundary
{
  constructor(private readonly compositorGateway: CompositorGateway) {}

  async execute(
    id: number,
    outputBoundary: OutputBoundary<CompositorOutput>,
  ): Promise<void> {
    const compositor = await this.compositorGateway.buscarPorId(id);
    if (!compositor) {
      throw new EntityNotFoundError('Compositor não encontrado');
    }

    outputBoundary.present(toCompositorOutput(compositor));
  }
}
