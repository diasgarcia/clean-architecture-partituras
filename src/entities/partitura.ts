import { Dificuldade } from './dificuldade';
import { DomainValidationError } from './errors';

export interface PartituraProps {
  id: number | null;
  titulo: string;
  instrumento: string | null;
  dificuldade: Dificuldade | null;
  status: string | null;
  caminhoPdf: string | null;
  compositorId: number;
  compositorNome?: string | null;
}

export interface PartituraDados {
  titulo: string;
  instrumento?: string | null;
  dificuldade?: Dificuldade | null;
  status?: string | null;
  caminhoPdf?: string | null;
  compositorId: number;
}

const DIFICULDADES_VALIDAS = new Set<string>(Object.values(Dificuldade));

export class Partitura {
  private constructor(
    public readonly id: number | null,
    private _titulo: string,
    private _instrumento: string | null,
    private _dificuldade: Dificuldade | null,
    private _status: string | null,
    private _caminhoPdf: string | null,
    private _compositorId: number,
    public readonly compositorNome: string | null = null,
  ) {}

  get titulo(): string {
    return this._titulo;
  }

  get instrumento(): string | null {
    return this._instrumento;
  }

  get dificuldade(): Dificuldade | null {
    return this._dificuldade;
  }

  get status(): string | null {
    return this._status;
  }

  get caminhoPdf(): string | null {
    return this._caminhoPdf;
  }

  get compositorId(): number {
    return this._compositorId;
  }

  static criar(dados: PartituraDados): Partitura {
    const validado = Partitura.validar(dados);
    return new Partitura(
      null,
      validado.titulo,
      validado.instrumento,
      validado.dificuldade,
      validado.status,
      validado.caminhoPdf,
      validado.compositorId,
      null,
    );
  }

  static reconstituir(props: PartituraProps): Partitura {
    return new Partitura(
      props.id,
      props.titulo,
      props.instrumento,
      props.dificuldade,
      props.status,
      props.caminhoPdf,
      props.compositorId,
      props.compositorNome ?? null,
    );
  }

  atualizar(dados: PartituraDados): void {
    const validado = Partitura.validar(dados);
    this._titulo = validado.titulo;
    this._instrumento = validado.instrumento;
    this._dificuldade = validado.dificuldade;
    this._status = validado.status;
    this._caminhoPdf = validado.caminhoPdf;
    this._compositorId = validado.compositorId;
  }

  private static validar(dados: PartituraDados): {
    titulo: string;
    instrumento: string | null;
    dificuldade: Dificuldade | null;
    status: string | null;
    caminhoPdf: string | null;
    compositorId: number;
  } {
    const titulo = dados.titulo?.trim() ?? '';
    if (!titulo || titulo.length > 255) {
      throw new DomainValidationError('Informe um título com até 255 caracteres');
    }

    if (!Number.isInteger(dados.compositorId) || dados.compositorId <= 0) {
      throw new DomainValidationError('Informe o ID do compositor');
    }

    const dificuldade = dados.dificuldade ?? null;
    if (dificuldade !== null && !DIFICULDADES_VALIDAS.has(dificuldade)) {
      throw new DomainValidationError(
        'Dificuldade inválida. Use INICIANTE, INTERMEDIARIO ou AVANCADO',
      );
    }

    return {
      titulo,
      instrumento: Partitura.normalizarOpcional(dados.instrumento, 255, 'instrumento'),
      dificuldade,
      status: Partitura.normalizarOpcional(dados.status, 100, 'status'),
      caminhoPdf: Partitura.normalizarOpcional(dados.caminhoPdf, 500, 'caminhoPdf'),
      compositorId: dados.compositorId,
    };
  }

  private static normalizarOpcional(
    valor: string | null | undefined,
    maxLen: number,
    campo: string,
  ): string | null {
    if (valor === undefined || valor === null) {
      return null;
    }
    const limpo = valor.trim();
    if (!limpo) {
      return null;
    }
    if (limpo.length > maxLen) {
      throw new DomainValidationError(
        `O campo ${campo} deve ter até ${maxLen} caracteres`,
      );
    }
    return limpo;
  }
}
