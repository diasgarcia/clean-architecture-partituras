import type { Dificuldade } from '../../entities/dificuldade';
import type { PaginatedResult } from '../../entities/pagination';
import type { OutputBoundary } from '../../use-cases/ports/output-boundary';
import type {
  PaginatedPartituraOutput,
  PartituraOutput,
} from '../../use-cases/ports/partitura.output';

export interface PartituraViewModel {
  id: number;
  titulo: string;
  instrumento: string | null;
  dificuldade: Dificuldade | null;
  status: string | null;
  caminhoPdf: string | null;
  compositorId: number;
  compositorNome: string | null;
}

export class PartituraPresenter implements OutputBoundary<PartituraOutput> {
  private _viewModel!: PartituraViewModel;

  get viewModel(): PartituraViewModel {
    return this._viewModel;
  }

  present(output: PartituraOutput): void {
    this._viewModel = { ...output };
  }
}

export class PartituraListPresenter
  implements OutputBoundary<PartituraOutput[]>
{
  private _viewModel: PartituraViewModel[] = [];

  get viewModel(): PartituraViewModel[] {
    return this._viewModel;
  }

  present(output: PartituraOutput[]): void {
    this._viewModel = output.map((item) => ({ ...item }));
  }
}

export class PartituraPagePresenter
  implements OutputBoundary<PaginatedPartituraOutput>
{
  private _viewModel: PaginatedResult<PartituraViewModel> = {
    conteudo: [],
    total: 0,
  };

  get viewModel(): PaginatedResult<PartituraViewModel> {
    return this._viewModel;
  }

  present(output: PaginatedPartituraOutput): void {
    this._viewModel = {
      conteudo: output.conteudo.map((item) => ({ ...item })),
      total: output.total,
    };
  }
}
