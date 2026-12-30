import { EntityNotFoundError } from '../../entities/errors';
import type { CompositorGateway } from '../gateways/compositor.gateway';
import {
  type CompositorOutput,
  toCompositorOutput,
} from '../ports/compositor.output';
import type { OutputBoundary } from '../ports/output-boundary';

export interface AtualizarCompositorInput {
  id: number;
  nome: string;
  anoNascimento?: number | null;
  anoFalecimento?: number | null;
}

export const ATUALIZAR_COMPOSITOR_INPUT_BOUNDARY = Symbol(
  'ATUALIZAR_COMPOSITOR_INPUT_BOUNDARY',
);

export interface AtualizarCompositorInputBoundary {
  execute(
    input: AtualizarCompositorInput,
    outputBoundary: OutputBoundary<CompositorOutput>,
  ): Promise<void>;
}

export class AtualizarCompositorInteractor
  implements AtualizarCompositorInputBoundary
{
  constructor(private readonly compositorGateway: CompositorGateway) {}

  async execute(
    input: AtualizarCompositorInput,
    outputBoundary: OutputBoundary<CompositorOutput>,
  ): Promise<void> {
    const compositor = await this.compositorGateway.buscarPorId(input.id);
    if (!compositor) {
      throw new EntityNotFoundError('Compositor não encontrado');
    }

    compositor.atualizar({
      nome: input.nome,
      anoNascimento: input.anoNascimento,
      anoFalecimento: input.anoFalecimento,
    });

    const atualizado = await this.compositorGateway.salvar(compositor);
    outputBoundary.present(toCompositorOutput(atualizado));
  }
}
