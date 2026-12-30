import { DomainValidationError } from './errors';
import { SessaoEstudo } from './sessao-estudo';

describe('SessaoEstudo (Circle 1 — Entity)', () => {
  it('deve criar sessão de estudo válida', () => {
    // Arrange
    const dados = {
      partituraId: 3,
      data: '2026-12-29',
      minutos: 45,
      observacoes: '  Prática com metrônomo  ',
    };

    // Act
    const sessao = SessaoEstudo.criar(dados);

    // Assert
    expect(sessao.id).toBeNull();
    expect(sessao.partituraId).toBe(3);
    expect(sessao.data).toBe('2026-12-29');
    expect(sessao.minutos).toBe(45);
    expect(sessao.observacoes).toBe('Prática com metrônomo');
  });

  it('deve rejeitar data inválida no calendário', () => {
    // Arrange
    const dados = {
      partituraId: 1,
      data: '2026-02-31',
      minutos: 30,
    };

    // Act & Assert
    expect(() => SessaoEstudo.criar(dados)).toThrow(DomainValidationError);
  });

  it('deve rejeitar minutos menores ou iguais a zero', () => {
    // Arrange
    const dados = {
      partituraId: 1,
      data: '2026-12-29',
      minutos: 0,
    };

    // Act & Assert
    expect(() => SessaoEstudo.criar(dados)).toThrow(
      'Os minutos devem ser maiores que zero',
    );
  });
});
