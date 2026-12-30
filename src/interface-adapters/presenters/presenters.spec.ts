import { CompositorPresenter } from './compositor.presenter';
import { TotalMinutosPresenter } from './sessao-estudo.presenter';

describe('Presenters (Circle 3 — Interface Adapters)', () => {
  it('CompositorPresenter deve transformar Output em ViewModel', () => {
    // Arrange
    const presenter = new CompositorPresenter();

    // Act
    presenter.present({
      id: 1,
      nome: 'Heitor Villa-Lobos',
      anoNascimento: 1887,
      anoFalecimento: 1959,
    });

    // Assert
    expect(presenter.viewModel).toEqual({
      id: 1,
      nome: 'Heitor Villa-Lobos',
      anoNascimento: 1887,
      anoFalecimento: 1959,
    });
  });

  it('TotalMinutosPresenter deve transformar total de minutos em ViewModel', () => {
    // Arrange
    const presenter = new TotalMinutosPresenter();

    // Act
    presenter.present({ partituraId: 4, totalMinutos: 90 });

    // Assert
    expect(presenter.viewModel).toEqual({ partituraId: 4, totalMinutos: 90 });
  });
});
