import { EntityNotFoundError } from '../../entities/errors';
import type { CompositorGateway } from '../gateways/compositor.gateway';
import type { PartituraGateway } from '../gateways/partitura.gateway';
import type { SessaoEstudoGateway } from '../gateways/sessao-estudo.gateway';
import type { OutputBoundary } from '../ports/output-boundary';
import type {
  SessaoEstudoOutput,
  TotalMinutosPartituraOutput,
} from '../ports/sessao-estudo.output';
import { BuscarSessoesPorCompositorInteractor } from './buscar-sessoes-por-compositor.use-case';
import { CalcularTotalMinutosPartituraInteractor } from './calcular-total-minutos-partitura.use-case';

function createMocks() {
  const sessaoGateway: jest.Mocked<SessaoEstudoGateway> = {
    listar: jest.fn(),
    listarPaginado: jest.fn(),
    buscarDetalhePorId: jest.fn(),
    buscarPorId: jest.fn(),
    buscarPorCompositor: jest.fn(),
    totalMinutosPorPartitura: jest.fn(),
    salvar: jest.fn(),
    excluir: jest.fn(),
  };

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

  return { sessaoGateway, partituraGateway, compositorGateway };
}

describe('SessoesEstudo Interactors (Circle 2 — Use Cases)', () => {
  it('CalcularTotalMinutosPartituraInteractor deve apresentar total de minutos', async () => {
    // Arrange
    const { sessaoGateway, partituraGateway } = createMocks();
    const outputBoundary: jest.Mocked<
      OutputBoundary<TotalMinutosPartituraOutput>
    > = {
      present: jest.fn(),
    };
    partituraGateway.existePorId.mockResolvedValue(true);
    sessaoGateway.totalMinutosPorPartitura.mockResolvedValue(120);
    const interactor = new CalcularTotalMinutosPartituraInteractor(
      sessaoGateway,
      partituraGateway,
    );

    // Act
    await interactor.execute(5, outputBoundary);

    // Assert
    expect(outputBoundary.present).toHaveBeenCalledWith({
      partituraId: 5,
      totalMinutos: 120,
    });
  });

  it('BuscarSessoesPorCompositorInteractor deve lançar EntityNotFoundError se compositor não existir', async () => {
    // Arrange
    const { sessaoGateway, compositorGateway } = createMocks();
    const outputBoundary: jest.Mocked<OutputBoundary<SessaoEstudoOutput[]>> = {
      present: jest.fn(),
    };
    compositorGateway.existePorId.mockResolvedValue(false);
    const interactor = new BuscarSessoesPorCompositorInteractor(
      sessaoGateway,
      compositorGateway,
    );

    // Act & Assert
    await expect(interactor.execute(999, outputBoundary)).rejects.toThrow(
      EntityNotFoundError,
    );
    expect(outputBoundary.present).not.toHaveBeenCalled();
  });
});
