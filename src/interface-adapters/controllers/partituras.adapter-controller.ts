import type { PaginatedResult } from '../../entities/pagination';
import type {
  AtualizarPartituraInput,
  AtualizarPartituraInputBoundary,
} from '../../use-cases/partituras/atualizar-partitura.use-case';
import type { BuscarPartituraInputBoundary } from '../../use-cases/partituras/buscar-partitura.use-case';
import type {
  CriarPartituraInput,
  CriarPartituraInputBoundary,
} from '../../use-cases/partituras/criar-partitura.use-case';
import type { ExcluirPartituraInputBoundary } from '../../use-cases/partituras/excluir-partitura.use-case';
import type { ListarPartiturasInputBoundary } from '../../use-cases/partituras/listar-partituras.use-case';
import type {
  ListarPartiturasPaginadoInput,
  ListarPartiturasPaginadoInputBoundary,
} from '../../use-cases/partituras/listar-partituras-paginado.use-case';
import {
  PartituraListPresenter,
  PartituraPagePresenter,
  PartituraPresenter,
  type PartituraViewModel,
} from '../presenters/partitura.presenter';

export class PartiturasAdapterController {
  constructor(
    private readonly listarUseCase: ListarPartiturasInputBoundary,
    private readonly listarPaginadoUseCase: ListarPartiturasPaginadoInputBoundary,
    private readonly buscarUseCase: BuscarPartituraInputBoundary,
    private readonly criarUseCase: CriarPartituraInputBoundary,
    private readonly atualizarUseCase: AtualizarPartituraInputBoundary,
    private readonly excluirUseCase: ExcluirPartituraInputBoundary,
  ) {}

  async listar(): Promise<PartituraViewModel[]> {
    const presenter = new PartituraListPresenter();
    await this.listarUseCase.execute(presenter);
    return presenter.viewModel;
  }

  async listarPaginado(
    input: ListarPartiturasPaginadoInput,
  ): Promise<PaginatedResult<PartituraViewModel>> {
    const presenter = new PartituraPagePresenter();
    await this.listarPaginadoUseCase.execute(input, presenter);
    return presenter.viewModel;
  }

  async buscar(id: number): Promise<PartituraViewModel> {
    const presenter = new PartituraPresenter();
    await this.buscarUseCase.execute(id, presenter);
    return presenter.viewModel;
  }

  async criar(input: CriarPartituraInput): Promise<PartituraViewModel> {
    const presenter = new PartituraPresenter();
    await this.criarUseCase.execute(input, presenter);
    return presenter.viewModel;
  }

  async atualizar(input: AtualizarPartituraInput): Promise<PartituraViewModel> {
    const presenter = new PartituraPresenter();
    await this.atualizarUseCase.execute(input, presenter);
    return presenter.viewModel;
  }

  excluir(id: number): Promise<void> {
    return this.excluirUseCase.execute(id);
  }
}
