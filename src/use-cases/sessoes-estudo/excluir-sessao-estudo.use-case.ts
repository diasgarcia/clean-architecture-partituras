import { EntityNotFoundError } from '../../entities/errors';
import type { SessaoEstudoGateway } from '../gateways/sessao-estudo.gateway';

export const EXCLUIR_SESSAO_ESTUDO_INPUT_BOUNDARY = Symbol(
  'EXCLUIR_SESSAO_ESTUDO_INPUT_BOUNDARY',
);

export interface ExcluirSessaoEstudoInputBoundary {
  execute(id: number): Promise<void>;
}

export class ExcluirSessaoEstudoInteractor
  implements ExcluirSessaoEstudoInputBoundary
{
  constructor(private readonly sessaoGateway: SessaoEstudoGateway) {}

  async execute(id: number): Promise<void> {
    const sessao = await this.sessaoGateway.buscarPorId(id);
    if (!sessao) {
      throw new EntityNotFoundError('Sessão de estudo não encontrada');
    }

    await this.sessaoGateway.excluir(id);
  }
}
