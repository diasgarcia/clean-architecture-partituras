import type { PaginatedResult } from '../../entities/pagination';
import type { OutputBoundary } from '../../use-cases/ports/output-boundary';
import type {
  PaginatedSessaoEstudoOutput,
  SessaoEstudoOutput,
  TotalMinutosPartituraOutput,
} from '../../use-cases/ports/sessao-estudo.output';

export interface SessaoEstudoViewModel {
  id: number;
  partituraId: number;
  partituraTitulo: string | null;
  compositorNome: string | null;
  data: string;
  minutos: number;
  observacoes: string | null;
}

export interface TotalMinutosViewModel {
  partituraId: number;
  totalMinutos: number;
}

export class SessaoEstudoPresenter
  implements OutputBoundary<SessaoEstudoOutput>
{
  private _viewModel!: SessaoEstudoViewModel;

  get viewModel(): SessaoEstudoViewModel {
    return this._viewModel;
  }

  present(output: SessaoEstudoOutput): void {
    this._viewModel = { ...output };
  }
}

export class SessaoEstudoListPresenter
  implements OutputBoundary<SessaoEstudoOutput[]>
{
  private _viewModel: SessaoEstudoViewModel[] = [];

  get viewModel(): SessaoEstudoViewModel[] {
    return this._viewModel;
  }

  present(output: SessaoEstudoOutput[]): void {
    this._viewModel = output.map((item) => ({ ...item }));
  }
}

export class SessaoEstudoPagePresenter
  implements OutputBoundary<PaginatedSessaoEstudoOutput>
{
  private _viewModel: PaginatedResult<SessaoEstudoViewModel> = {
    conteudo: [],
    total: 0,
  };

  get viewModel(): PaginatedResult<SessaoEstudoViewModel> {
    return this._viewModel;
  }

  present(output: PaginatedSessaoEstudoOutput): void {
    this._viewModel = {
      conteudo: output.conteudo.map((item) => ({ ...item })),
      total: output.total,
    };
  }
}

export class TotalMinutosPresenter
  implements OutputBoundary<TotalMinutosPartituraOutput>
{
  private _viewModel!: TotalMinutosViewModel;

  get viewModel(): TotalMinutosViewModel {
    return this._viewModel;
  }

  present(output: TotalMinutosPartituraOutput): void {
    this._viewModel = { ...output };
  }
}
