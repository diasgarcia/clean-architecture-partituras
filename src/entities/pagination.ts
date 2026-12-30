import { DomainValidationError } from './errors';

export interface PaginationParams {
  page: number;
  size: number;
  busca: string;
}

export interface PaginatedResult<T> {
  conteudo: T[];
  total: number;
}

export function createPaginationParams(
  page: number,
  size = 5,
  busca = '',
): PaginationParams {
  if (
    !Number.isInteger(page) ||
    page < 0 ||
    !Number.isInteger(size) ||
    size < 1 ||
    size > 100
  ) {
    throw new DomainValidationError(
      'Informe uma página a partir de zero e um tamanho entre 1 e 100',
    );
  }

  return {
    page,
    size,
    busca: busca.trim(),
  };
}
