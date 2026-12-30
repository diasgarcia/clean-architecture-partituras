import { EntityNotFoundError } from '../../entities/errors';
import type { SessaoEstudoGateway } from '../gateways/sessao-estudo.gateway';
import type { OutputBoundary } from '../ports/output-boundary';
import {
  type SessaoEstudoOutput,
  toSessaoEstudoOutput,
} from '../ports/sessao-estudo.output';

export const BUSCAR_SESSAO_ESTUDO_INPUT_BOUNDARY = Symbol(
  'BUSCAR_SESSAO_ESTUDO_INPUT_BOUNDARY',
);

export interface BuscarSessaoEstudoInputBoundary {
  execute(
    id: number,
    outputBoundary: OutputBoundary<SessaoEstudoOutput>,
  ): Promise<void>;
}

export class BuscarSessaoEstudoInteractor
  implements BuscarSessaoEstudoInputBoundary
{
  constructor(private readonly sessaoGateway: SessaoEstudoGateway) {}

  async execute(
    id: number,
    outputBoundary: OutputBoundary<SessaoEstudoOutput>,
  ): Promise<void> {
    const sessao = await this.sessaoGateway.buscarPorId(id);
    if (!sessao) {
      throw new EntityNotFoundError('Sessão de estudo não encontrada');
    }

    outputBoundary.present(toSessaoEstudoOutput(sessao));
  }
}
