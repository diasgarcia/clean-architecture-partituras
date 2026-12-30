import { DomainValidationError } from './errors';

export interface CompositorProps {
  id: number | null;
  nome: string;
  anoNascimento: number | null;
  anoFalecimento: number | null;
}

export interface CompositorDados {
  nome: string;
  anoNascimento?: number | null;
  anoFalecimento?: number | null;
}

export class Compositor {
  private constructor(
    public readonly id: number | null,
    private _nome: string,
    private _anoNascimento: number | null,
    private _anoFalecimento: number | null,
  ) {}

  get nome(): string {
    return this._nome;
  }

  get anoNascimento(): number | null {
    return this._anoNascimento;
  }

  get anoFalecimento(): number | null {
    return this._anoFalecimento;
  }

  static criar(
    dados: CompositorDados,
    anoAtual = new Date().getFullYear(),
  ): Compositor {
    const validado = Compositor.validar(dados, anoAtual);
    return new Compositor(
      null,
      validado.nome,
      validado.anoNascimento,
      validado.anoFalecimento,
    );
  }

  static reconstituir(props: CompositorProps): Compositor {
    return new Compositor(
      props.id,
      props.nome,
      props.anoNascimento,
      props.anoFalecimento,
    );
  }

  atualizar(
    dados: CompositorDados,
    anoAtual = new Date().getFullYear(),
  ): void {
    const validado = Compositor.validar(dados, anoAtual);
    this._nome = validado.nome;
    this._anoNascimento = validado.anoNascimento;
    this._anoFalecimento = validado.anoFalecimento;
  }

  private static validar(
    dados: CompositorDados,
    anoAtual: number,
  ): {
    nome: string;
    anoNascimento: number | null;
    anoFalecimento: number | null;
  } {
    const nome = dados.nome?.trim() ?? '';
    if (!nome || nome.length > 255) {
      throw new DomainValidationError('Informe um nome com até 255 caracteres');
    }

    const nascimento = dados.anoNascimento ?? null;
    const falecimento = dados.anoFalecimento ?? null;

    if (
      (nascimento !== null &&
        (!Number.isInteger(nascimento) ||
          nascimento < 1 ||
          nascimento > anoAtual)) ||
      (falecimento !== null &&
        (!Number.isInteger(falecimento) ||
          falecimento < 1 ||
          falecimento > anoAtual))
    ) {
      throw new DomainValidationError(`Informe anos entre 1 e ${anoAtual}`);
    }

    if (
      nascimento !== null &&
      falecimento !== null &&
      falecimento < nascimento
    ) {
      throw new DomainValidationError(
        'O falecimento não pode ser anterior ao nascimento',
      );
    }

    return { nome, anoNascimento: nascimento, anoFalecimento: falecimento };
  }
}
