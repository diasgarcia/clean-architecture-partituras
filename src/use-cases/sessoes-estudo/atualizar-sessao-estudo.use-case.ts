import { EntityNotFoundError } from '../../entities/errors';
import type { PartituraGateway } from '../gateways/partitura.gateway';
import type { SessaoEstudoGateway } from '../gateways/sessao-estudo.gateway';
import type { OutputBoundary } from '../ports/output-boundary';
import {
  type SessaoEstudoOutput,
  toSessaoEstudoOutput,
} from '../ports/sessao-estudo.output';

export interface AtualizarSessaoEstudoInput {
  id: number;
  partituraId: number;
  data: string;
  minutos: number;
  observacoes?: string | null;
}

export const ATUALIZAR_SESSAO_ESTUDO_INPUT_BOUNDARY = Symbol(
  'ATUALIZAR_SESSAO_ESTUDO_INPUT_BOUNDARY',
);

export interface AtualizarSessaoEstudoInputBoundary {
  execute(
    input: AtualizarSessaoEstudoInput,
    outputBoundary: OutputBoundary<SessaoEstudoOutput>,
  ): Promise<void>;
}

export class AtualizarSessaoEstudoInteractor
  implements AtualizarSessaoEstudoInputBoundary
{
  constructor(
    private readonly sessaoGateway: SessaoEstudoGateway,
    private readonly partituraGateway: PartituraGateway,
  ) {}

  async execute(
    input: AtualizarSessaoEstudoInput,
    outputBoundary: OutputBoundary<SessaoEstudoOutput>,
  ): Promise<void> {
    const sessao = await this.sessaoGateway.buscarPorId(input.id);
    if (!sessao) {
      throw new EntityNotFoundError('Sessão de estudo não encontrada');
    }

    const partituraExiste = await this.partituraGateway.existePorId(
      input.partituraId,
    );
    if (!partituraExiste) {
      throw new EntityNotFoundError('Partitura não encontrada');
    }

    sessao.atualizar({
      partituraId: input.partituraId,
      data: input.data,
      minutos: input.minutos,
      observacoes: input.observacoes,
    });

    const atualizada = await this.sessaoGateway.salvar(sessao);
    outputBoundary.present(toSessaoEstudoOutput(atualizada));
  }
}
