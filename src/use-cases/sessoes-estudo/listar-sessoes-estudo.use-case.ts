import type { SessaoEstudoGateway } from '../gateways/sessao-estudo.gateway';
import type { OutputBoundary } from '../ports/output-boundary';
import {
  type SessaoEstudoOutput,
  toSessaoEstudoOutput,
} from '../ports/sessao-estudo.output';

export const LISTAR_SESSOES_ESTUDO_INPUT_BOUNDARY = Symbol(
  'LISTAR_SESSOES_ESTUDO_INPUT_BOUNDARY',
);

export interface ListarSessoesEstudoInputBoundary {
  execute(outputBoundary: OutputBoundary<SessaoEstudoOutput[]>): Promise<void>;
}

export class ListarSessoesEstudoInteractor
  implements ListarSessoesEstudoInputBoundary
{
  constructor(private readonly sessaoGateway: SessaoEstudoGateway) {}

  async execute(
    outputBoundary: OutputBoundary<SessaoEstudoOutput[]>,
  ): Promise<void> {
    const sessoes = await this.sessaoGateway.listar();
    outputBoundary.present(sessoes.map((item) => toSessaoEstudoOutput(item)));
  }
}
