import { EntityNotFoundError } from '../../entities/errors';
import { SessaoEstudo } from '../../entities/sessao-estudo';
import type { PartituraGateway } from '../gateways/partitura.gateway';
import type { SessaoEstudoGateway } from '../gateways/sessao-estudo.gateway';
import type { OutputBoundary } from '../ports/output-boundary';
import {
  type SessaoEstudoOutput,
  toSessaoEstudoOutput,
} from '../ports/sessao-estudo.output';

export interface CriarSessaoEstudoInput {
  partituraId: number;
  data: string;
  minutos: number;
  observacoes?: string | null;
}

export const CRIAR_SESSAO_ESTUDO_INPUT_BOUNDARY = Symbol(
  'CRIAR_SESSAO_ESTUDO_INPUT_BOUNDARY',
);

export interface CriarSessaoEstudoInputBoundary {
  execute(
    input: CriarSessaoEstudoInput,
    outputBoundary: OutputBoundary<SessaoEstudoOutput>,
  ): Promise<void>;
}

export class CriarSessaoEstudoInteractor
  implements CriarSessaoEstudoInputBoundary
{
  constructor(
    private readonly sessaoGateway: SessaoEstudoGateway,
    private readonly partituraGateway: PartituraGateway,
  ) {}

  async execute(
    input: CriarSessaoEstudoInput,
    outputBoundary: OutputBoundary<SessaoEstudoOutput>,
  ): Promise<void> {
    const partituraExiste = await this.partituraGateway.existePorId(
      input.partituraId,
    );
    if (!partituraExiste) {
      throw new EntityNotFoundError('Partitura não encontrada');
    }

    const sessao = SessaoEstudo.criar({
      partituraId: input.partituraId,
      data: input.data,
      minutos: input.minutos,
      observacoes: input.observacoes,
    });

    const salva = await this.sessaoGateway.salvar(sessao);
    outputBoundary.present(toSessaoEstudoOutput(salva));
  }
}
