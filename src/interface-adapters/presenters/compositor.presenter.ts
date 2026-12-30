import type { PaginatedResult } from '../../entities/pagination';
import type {
  CompositorOutput,
  PaginatedCompositorOutput,
} from '../../use-cases/ports/compositor.output';
import type { OutputBoundary } from '../../use-cases/ports/output-boundary';

export interface CompositorViewModel {
  id: number;
  nome: string;
  anoNascimento: number | null;
  anoFalecimento: number | null;
}

export class CompositorPresenter implements OutputBoundary<CompositorOutput> {
  private _viewModel!: CompositorViewModel;

  get viewModel(): CompositorViewModel {
    return this._viewModel;
  }

  present(output: CompositorOutput): void {
    this._viewModel = {
      id: output.id,
      nome: output.nome,
      anoNascimento: output.anoNascimento,
      anoFalecimento: output.anoFalecimento,
    };
  }
}

export class CompositorListPresenter
  implements OutputBoundary<CompositorOutput[]>
{
  private _viewModel: CompositorViewModel[] = [];

  get viewModel(): CompositorViewModel[] {
    return this._viewModel;
  }

  present(output: CompositorOutput[]): void {
    this._viewModel = output.map((item) => ({
      id: item.id,
      nome: item.nome,
      anoNascimento: item.anoNascimento,
      anoFalecimento: item.anoFalecimento,
    }));
  }
}

export class CompositorPagePresenter
  implements OutputBoundary<PaginatedCompositorOutput>
{
  private _viewModel: PaginatedResult<CompositorViewModel> = {
    conteudo: [],
    total: 0,
  };

  get viewModel(): PaginatedResult<CompositorViewModel> {
    return this._viewModel;
  }

  present(output: PaginatedCompositorOutput): void {
    this._viewModel = {
      conteudo: output.conteudo.map((item) => ({
        id: item.id,
        nome: item.nome,
        anoNascimento: item.anoNascimento,
        anoFalecimento: item.anoFalecimento,
      })),
      total: output.total,
    };
  }
}
