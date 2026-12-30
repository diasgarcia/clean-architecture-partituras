import { Dificuldade } from '../../entities/dificuldade';
import {
  DomainConflictError,
  EntityNotFoundError,
} from '../../entities/errors';
import { Partitura } from '../../entities/partitura';
import type { CompositorGateway } from '../gateways/compositor.gateway';
import type { PartituraGateway } from '../gateways/partitura.gateway';
import type { OutputBoundary } from '../ports/output-boundary';
import type { PartituraOutput } from '../ports/partitura.output';
import { CriarPartituraInteractor } from './criar-partitura.use-case';
import { ExcluirPartituraInteractor } from './excluir-partitura.use-case';

function createMocks() {
  const partituraGateway: jest.Mocked<PartituraGateway> = {
    listar: jest.fn(),
    listarPaginado: jest.fn(),
    buscarDetalhePorId: jest.fn(),
    buscarPorId: jest.fn(),
    existePorId: jest.fn(),
    possuiSessoesVinculadas: jest.fn(),
    salvar: jest.fn(),
    excluir: jest.fn(),
  };

  const compositorGateway: jest.Mocked<CompositorGateway> = {
    listar: jest.fn(),
    listarPaginado: jest.fn(),
    buscarPorId: jest.fn(),
    existePorId: jest.fn(),
    possuiPartiturasVinculadas: jest.fn(),
    salvar: jest.fn(),
    excluir: jest.fn(),
  };

  return { partituraGateway, compositorGateway };
}

describe('Partituras Interactors (Circle 2 — Use Cases)', () => {
  it('CriarPartituraInteractor deve rejeitar se o compositor não existir', async () => {
    // Arrange
    const { partituraGateway, compositorGateway } = createMocks();
    const outputBoundary: jest.Mocked<OutputBoundary<PartituraOutput>> = {
      present: jest.fn(),
    };
    compositorGateway.existePorId.mockResolvedValue(false);
    const interactor = new CriarPartituraInteractor(
      partituraGateway,
      compositorGateway,
    );

    // Act & Assert
    await expect(
      interactor.execute(
        {
          titulo: 'Balada No. 1',
          dificuldade: Dificuldade.AVANCADO,
          compositorId: 404,
        },
        outputBoundary,
      ),
    ).rejects.toThrow(EntityNotFoundError);
    expect(partituraGateway.salvar).not.toHaveBeenCalled();
  });

  it('ExcluirPartituraInteractor deve lançar DomainConflictError com sessões vinculadas', async () => {
    // Arrange
    const { partituraGateway } = createMocks();
    partituraGateway.buscarPorId.mockResolvedValue(
      Partitura.reconstituir({
        id: 10,
        titulo: 'Balada No. 1',
        instrumento: 'Piano',
        dificuldade: Dificuldade.AVANCADO,
        status: 'EM_ESTUDO',
        caminhoPdf: null,
        compositorId: 1,
      }),
    );
    partituraGateway.possuiSessoesVinculadas.mockResolvedValue(true);
    const interactor = new ExcluirPartituraInteractor(partituraGateway);

    // Act & Assert
    await expect(interactor.execute(10)).rejects.toThrow(DomainConflictError);
    expect(partituraGateway.excluir).not.toHaveBeenCalled();
  });
});
