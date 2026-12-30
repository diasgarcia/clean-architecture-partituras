import type { PaginatedResult } from '../../entities/pagination';
import type {
  AtualizarSessaoEstudoInput,
  AtualizarSessaoEstudoInputBoundary,
} from '../../use-cases/sessoes-estudo/atualizar-sessao-estudo.use-case';
import type { BuscarSessaoEstudoInputBoundary } from '../../use-cases/sessoes-estudo/buscar-sessao-estudo.use-case';
import type { BuscarSessoesPorCompositorInputBoundary } from '../../use-cases/sessoes-estudo/buscar-sessoes-por-compositor.use-case';
import type { CalcularTotalMinutosPartituraInputBoundary } from '../../use-cases/sessoes-estudo/calcular-total-minutos-partitura.use-case';
import type {
  CriarSessaoEstudoInput,
  CriarSessaoEstudoInputBoundary,
} from '../../use-cases/sessoes-estudo/criar-sessao-estudo.use-case';
import type { ExcluirSessaoEstudoInputBoundary } from '../../use-cases/sessoes-estudo/excluir-sessao-estudo.use-case';
import type { ListarSessoesEstudoInputBoundary } from '../../use-cases/sessoes-estudo/listar-sessoes-estudo.use-case';
import type {
  ListarSessoesEstudoPaginadoInput,
  ListarSessoesEstudoPaginadoInputBoundary,
} from '../../use-cases/sessoes-estudo/listar-sessoes-estudo-paginado.use-case';
import {
  SessaoEstudoListPresenter,
  SessaoEstudoPagePresenter,
  SessaoEstudoPresenter,
  type SessaoEstudoViewModel,
  TotalMinutosPresenter,
  type TotalMinutosViewModel,
} from '../presenters/sessao-estudo.presenter';

export class SessoesEstudoAdapterController {
  constructor(
    private readonly listarUseCase: ListarSessoesEstudoInputBoundary,
    private readonly listarPaginadoUseCase: ListarSessoesEstudoPaginadoInputBoundary,
    private readonly buscarUseCase: BuscarSessaoEstudoInputBoundary,
    private readonly buscarPorCompositorUseCase: BuscarSessoesPorCompositorInputBoundary,
    private readonly calcularTotalMinutosUseCase: CalcularTotalMinutosPartituraInputBoundary,
    private readonly criarUseCase: CriarSessaoEstudoInputBoundary,
    private readonly atualizarUseCase: AtualizarSessaoEstudoInputBoundary,
    private readonly excluirUseCase: ExcluirSessaoEstudoInputBoundary,
  ) {}

  async listar(): Promise<SessaoEstudoViewModel[]> {
    const presenter = new SessaoEstudoListPresenter();
    await this.listarUseCase.execute(presenter);
    return presenter.viewModel;
  }

  async listarPaginado(
    input: ListarSessoesEstudoPaginadoInput,
  ): Promise<PaginatedResult<SessaoEstudoViewModel>> {
    const presenter = new SessaoEstudoPagePresenter();
    await this.listarPaginadoUseCase.execute(input, presenter);
    return presenter.viewModel;
  }

  async buscar(id: number): Promise<SessaoEstudoViewModel> {
    const presenter = new SessaoEstudoPresenter();
    await this.buscarUseCase.execute(id, presenter);
    return presenter.viewModel;
  }

  async buscarPorCompositor(
    compositorId: number,
  ): Promise<SessaoEstudoViewModel[]> {
    const presenter = new SessaoEstudoListPresenter();
    await this.buscarPorCompositorUseCase.execute(compositorId, presenter);
    return presenter.viewModel;
  }

  async totalMinutosPorPartitura(
    partituraId: number,
  ): Promise<TotalMinutosViewModel> {
    const presenter = new TotalMinutosPresenter();
    await this.calcularTotalMinutosUseCase.execute(partituraId, presenter);
    return presenter.viewModel;
  }

  async criar(input: CriarSessaoEstudoInput): Promise<SessaoEstudoViewModel> {
    const presenter = new SessaoEstudoPresenter();
    await this.criarUseCase.execute(input, presenter);
    return presenter.viewModel;
  }

  async atualizar(
    input: AtualizarSessaoEstudoInput,
  ): Promise<SessaoEstudoViewModel> {
    const presenter = new SessaoEstudoPresenter();
    await this.atualizarUseCase.execute(input, presenter);
    return presenter.viewModel;
  }

  excluir(id: number): Promise<void> {
    return this.excluirUseCase.execute(id);
  }
}
