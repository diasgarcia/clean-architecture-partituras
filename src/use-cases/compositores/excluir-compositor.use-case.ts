import {
  DomainConflictError,
  EntityNotFoundError,
} from '../../entities/errors';
import type { CompositorGateway } from '../gateways/compositor.gateway';

export const EXCLUIR_COMPOSITOR_INPUT_BOUNDARY = Symbol(
  'EXCLUIR_COMPOSITOR_INPUT_BOUNDARY',
);

export interface ExcluirCompositorInputBoundary {
  execute(id: number): Promise<void>;
}

export class ExcluirCompositorInteractor
  implements ExcluirCompositorInputBoundary
{
  constructor(private readonly compositorGateway: CompositorGateway) {}

  async execute(id: number): Promise<void> {
    const compositor = await this.compositorGateway.buscarPorId(id);
    if (!compositor) {
      throw new EntityNotFoundError('Compositor não encontrado');
    }

    const possuiPartituras =
      await this.compositorGateway.possuiPartiturasVinculadas(id);
    if (possuiPartituras) {
      throw new DomainConflictError(
        'Exclua ou transfira as partituras deste compositor antes de excluí-lo',
      );
    }

    await this.compositorGateway.excluir(id);
  }
}
