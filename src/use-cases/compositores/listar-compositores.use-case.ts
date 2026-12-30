import type { CompositorGateway } from '../gateways/compositor.gateway';
import {
  type CompositorOutput,
  toCompositorOutput,
} from '../ports/compositor.output';
import type { OutputBoundary } from '../ports/output-boundary';

export const LISTAR_COMPOSITORES_INPUT_BOUNDARY = Symbol(
  'LISTAR_COMPOSITORES_INPUT_BOUNDARY',
);

export interface ListarCompositoresInputBoundary {
  execute(outputBoundary: OutputBoundary<CompositorOutput[]>): Promise<void>;
}

export class ListarCompositoresInteractor
  implements ListarCompositoresInputBoundary
{
  constructor(private readonly compositorGateway: CompositorGateway) {}

  async execute(
    outputBoundary: OutputBoundary<CompositorOutput[]>,
  ): Promise<void> {
    const compositores = await this.compositorGateway.listar();
    outputBoundary.present(compositores.map((item) => toCompositorOutput(item)));
  }
}
