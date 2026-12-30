import { Compositor } from '../../entities/compositor';
import type { CompositorGateway } from '../gateways/compositor.gateway';
import {
  type CompositorOutput,
  toCompositorOutput,
} from '../ports/compositor.output';
import type { OutputBoundary } from '../ports/output-boundary';

export interface CriarCompositorInput {
  nome: string;
  anoNascimento?: number | null;
  anoFalecimento?: number | null;
}

export const CRIAR_COMPOSITOR_INPUT_BOUNDARY = Symbol(
  'CRIAR_COMPOSITOR_INPUT_BOUNDARY',
);

export interface CriarCompositorInputBoundary {
  execute(
    input: CriarCompositorInput,
    outputBoundary: OutputBoundary<CompositorOutput>,
  ): Promise<void>;
}

export class CriarCompositorInteractor implements CriarCompositorInputBoundary {
  constructor(private readonly compositorGateway: CompositorGateway) {}

  async execute(
    input: CriarCompositorInput,
    outputBoundary: OutputBoundary<CompositorOutput>,
  ): Promise<void> {
    const compositor = Compositor.criar({
      nome: input.nome,
      anoNascimento: input.anoNascimento,
      anoFalecimento: input.anoFalecimento,
    });

    const salvo = await this.compositorGateway.salvar(compositor);
    outputBoundary.present(toCompositorOutput(salvo));
  }
}
