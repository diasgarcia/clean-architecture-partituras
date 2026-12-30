import { Compositor } from '../../entities/compositor';
import {
  DomainConflictError,
  EntityNotFoundError,
} from '../../entities/errors';
import type { CompositorGateway } from '../gateways/compositor.gateway';
import type { CompositorOutput } from '../ports/compositor.output';
import type { OutputBoundary } from '../ports/output-boundary';
import { BuscarCompositorInteractor } from './buscar-compositor.use-case';
import { CriarCompositorInteractor } from './criar-compositor.use-case';
import { ExcluirCompositorInteractor } from './excluir-compositor.use-case';

function createGatewayMock(): jest.Mocked<CompositorGateway> {
  return {
    listar: jest.fn(),
    listarPaginado: jest.fn(),
    buscarPorId: jest.fn(),
    existePorId: jest.fn(),
    possuiPartiturasVinculadas: jest.fn(),
    salvar: jest.fn(),
    excluir: jest.fn(),
  };
}

describe('Compositores Interactors (Circle 2 — Use Cases)', () => {
  it('CriarCompositorInteractor deve enviar Output ao OutputBoundary', async () => {
    // Arrange
    const gateway = createGatewayMock();
    const outputBoundary: jest.Mocked<OutputBoundary<CompositorOutput>> = {
      present: jest.fn(),
    };
    gateway.salvar.mockImplementation(async (compositor) =>
      Compositor.reconstituir({
        id: 1,
        nome: compositor.nome,
        anoNascimento: compositor.anoNascimento,
        anoFalecimento: compositor.anoFalecimento,
      }),
    );
    const interactor = new CriarCompositorInteractor(gateway);

    // Act
    await interactor.execute(
      { nome: 'Frédéric Chopin', anoNascimento: 1810, anoFalecimento: 1849 },
      outputBoundary,
    );

    // Assert
    expect(outputBoundary.present).toHaveBeenCalledWith({
      id: 1,
      nome: 'Frédéric Chopin',
      anoNascimento: 1810,
      anoFalecimento: 1849,
    });
  });

  it('BuscarCompositorInteractor deve lançar EntityNotFoundError se não existir', async () => {
    // Arrange
    const gateway = createGatewayMock();
    const outputBoundary: jest.Mocked<OutputBoundary<CompositorOutput>> = {
      present: jest.fn(),
    };
    gateway.buscarPorId.mockResolvedValue(null);
    const interactor = new BuscarCompositorInteractor(gateway);

    // Act & Assert
    await expect(interactor.execute(99, outputBoundary)).rejects.toThrow(
      EntityNotFoundError,
    );
    expect(outputBoundary.present).not.toHaveBeenCalled();
  });

  it('ExcluirCompositorInteractor deve lançar DomainConflictError com partituras vinculadas', async () => {
    // Arrange
    const gateway = createGatewayMock();
    gateway.buscarPorId.mockResolvedValue(
      Compositor.reconstituir({
        id: 1,
        nome: 'Chopin',
        anoNascimento: 1810,
        anoFalecimento: 1849,
      }),
    );
    gateway.possuiPartiturasVinculadas.mockResolvedValue(true);
    const interactor = new ExcluirCompositorInteractor(gateway);

    // Act & Assert
    await expect(interactor.execute(1)).rejects.toThrow(DomainConflictError);
    expect(gateway.excluir).not.toHaveBeenCalled();
  });
});
