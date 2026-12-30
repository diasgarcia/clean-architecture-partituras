import { DomainValidationError } from './errors';

export interface SessaoEstudoProps {
  id: number | null;
  partituraId: number;
  data: string;
  minutos: number;
  observacoes: string | null;
  partituraTitulo?: string | null;
  compositorNome?: string | null;
}

export interface SessaoEstudoDados {
  partituraId: number;
  data: string;
  minutos: number;
  observacoes?: string | null;
}

const ISO_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

export class SessaoEstudo {
  private constructor(
    public readonly id: number | null,
    private _partituraId: number,
    private _data: string,
    private _minutos: number,
    private _observacoes: string | null,
    public readonly partituraTitulo: string | null = null,
    public readonly compositorNome: string | null = null,
  ) {}

  get partituraId(): number {
    return this._partituraId;
  }

  get data(): string {
    return this._data;
  }

  get minutos(): number {
    return this._minutos;
  }

  get observacoes(): string | null {
    return this._observacoes;
  }

  static criar(dados: SessaoEstudoDados): SessaoEstudo {
    const validado = SessaoEstudo.validar(dados);
    return new SessaoEstudo(
      null,
      validado.partituraId,
      validado.data,
      validado.minutos,
      validado.observacoes,
      null,
      null,
    );
  }

  static reconstituir(props: SessaoEstudoProps): SessaoEstudo {
    return new SessaoEstudo(
      props.id,
      props.partituraId,
      props.data,
      props.minutos,
      props.observacoes,
      props.partituraTitulo ?? null,
      props.compositorNome ?? null,
    );
  }

  atualizar(dados: SessaoEstudoDados): void {
    const validado = SessaoEstudo.validar(dados);
    this._partituraId = validado.partituraId;
    this._data = validado.data;
    this._minutos = validado.minutos;
    this._observacoes = validado.observacoes;
  }

  private static validar(dados: SessaoEstudoDados): {
    partituraId: number;
    data: string;
    minutos: number;
    observacoes: string | null;
  } {
    if (!Number.isInteger(dados.partituraId) || dados.partituraId <= 0) {
      throw new DomainValidationError('Informe o ID da partitura');
    }

    const data = dados.data?.trim() ?? '';
    if (!SessaoEstudo.ehDataIsoValida(data)) {
      throw new DomainValidationError(
        'Informe a data do estudo no formato YYYY-MM-DD',
      );
    }

    if (!Number.isInteger(dados.minutos) || dados.minutos <= 0) {
      throw new DomainValidationError('Os minutos devem ser maiores que zero');
    }

    const observacoes =
      dados.observacoes === undefined || dados.observacoes === null
        ? null
        : dados.observacoes.trim() || null;

    if (observacoes !== null && observacoes.length > 1000) {
      throw new DomainValidationError(
        'As observações devem ter até 1000 caracteres',
      );
    }

    return {
      partituraId: dados.partituraId,
      data,
      minutos: dados.minutos,
      observacoes,
    };
  }

  private static ehDataIsoValida(valor: string): boolean {
    const match = ISO_DATE_REGEX.exec(valor);
    if (!match) {
      return false;
    }

    const ano = Number(match[1]);
    const mes = Number(match[2]);
    const dia = Number(match[3]);
    const date = new Date(Date.UTC(ano, mes - 1, dia));

    return (
      date.getUTCFullYear() === ano &&
      date.getUTCMonth() === mes - 1 &&
      date.getUTCDate() === dia
    );
  }
}
