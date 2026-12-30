import type { PaginatedResult } from '../../entities/pagination';
import type {
  AtualizarCompositorInput,
  AtualizarCompositorInputBoundary,
} from '../../use-cases/compositores/atualizar-compositor.use-case';
import type { BuscarCompositorInputBoundary } from '../../use-cases/compositores/buscar-compositor.use-case';
import type {
  CriarCompositorInput,
  CriarCompositorInputBoundary,
} from '../../use-cases/compositores/criar-compositor.use-case';
import type { ExcluirCompositorInputBoundary } from '../../use-cases/compositores/excluir-compositor.use-case';
import type { ListarCompositoresInputBoundary } from '../../use-cases/compositores/listar-compositores.use-case';
import type {
  ListarCompositoresPaginadoInput,
  ListarCompositoresPaginadoInputBoundary,
} from '../../use-cases/compositores/listar-compositores-paginado.use-case';
import {
  CompositorListPresenter,
  CompositorPagePresenter,
  CompositorPresenter,
  type CompositorViewModel,
} from '../presenters/compositor.presenter';

export class CompositoresAdapterController {
  constructor(
    private readonly listarUseCase: ListarCompositoresInputBoundary,
    private readonly listarPaginadoUseCase: ListarCompositoresPaginadoInputBoundary,
    private readonly buscarUseCase: BuscarCompositorInputBoundary,
    private readonly criarUseCase: CriarCompositorInputBoundary,
    private readonly atualizarUseCase: AtualizarCompositorInputBoundary,
    private readonly excluirUseCase: ExcluirCompositorInputBoundary,
  ) {}

  async listar(): Promise<CompositorViewModel[]> {
    const presenter = new CompositorListPresenter();
    await this.listarUseCase.execute(presenter);
    return presenter.viewModel;
  }

  async listarPaginado(
    input: ListarCompositoresPaginadoInput,
  ): Promise<PaginatedResult<CompositorViewModel>> {
    const presenter = new CompositorPagePresenter();
    await this.listarPaginadoUseCase.execute(input, presenter);
    return presenter.viewModel;
  }

  async buscar(id: number): Promise<CompositorViewModel> {
    const presenter = new CompositorPresenter();
    await this.buscarUseCase.execute(id, presenter);
    return presenter.viewModel;
  }

  async criar(input: CriarCompositorInput): Promise<CompositorViewModel> {
    const presenter = new CompositorPresenter();
    await this.criarUseCase.execute(input, presenter);
    return presenter.viewModel;
  }

  async atualizar(
    input: AtualizarCompositorInput,
  ): Promise<CompositorViewModel> {
    const presenter = new CompositorPresenter();
    await this.atualizarUseCase.execute(input, presenter);
    return presenter.viewModel;
  }

  excluir(id: number): Promise<void> {
    return this.excluirUseCase.execute(id);
  }
}
