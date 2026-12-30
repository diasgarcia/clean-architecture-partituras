import type { Compositor } from '../../entities/compositor';
import type { PaginatedResult } from '../../entities/pagination';

export interface CompositorOutput {
  id: number;
  nome: string;
  anoNascimento: number | null;
  anoFalecimento: number | null;
}

export type PaginatedCompositorOutput = PaginatedResult<CompositorOutput>;

export function toCompositorOutput(compositor: Compositor): CompositorOutput {
  if (compositor.id === null) {
    throw new Error('Compositor não persistido não pode gerar Output');
  }

  return {
    id: compositor.id,
    nome: compositor.nome,
    anoNascimento: compositor.anoNascimento,
    anoFalecimento: compositor.anoFalecimento,
  };
}
