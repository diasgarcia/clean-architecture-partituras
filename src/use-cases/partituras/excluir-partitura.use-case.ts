import {
  DomainConflictError,
  EntityNotFoundError,
} from '../../entities/errors';
import type { PartituraGateway } from '../gateways/partitura.gateway';

export const EXCLUIR_PARTITURA_INPUT_BOUNDARY = Symbol(
  'EXCLUIR_PARTITURA_INPUT_BOUNDARY',
);

export interface ExcluirPartituraInputBoundary {
  execute(id: number): Promise<void>;
}

export class ExcluirPartituraInteractor
  implements ExcluirPartituraInputBoundary
{
  constructor(private readonly partituraGateway: PartituraGateway) {}

  async execute(id: number): Promise<void> {
    const partitura = await this.partituraGateway.buscarPorId(id);
    if (!partitura) {
      throw new EntityNotFoundError('Partitura não encontrada');
    }

    const possuiSessoes =
      await this.partituraGateway.possuiSessoesVinculadas(id);
    if (possuiSessoes) {
      throw new DomainConflictError(
        'Exclua ou transfira as sessões de estudo desta partitura antes de excluí-la',
      );
    }

    await this.partituraGateway.excluir(id);
  }
}
