import { Compositor } from './compositor';
import { DomainValidationError } from './errors';

describe('Compositor (Circle 1 — Entity)', () => {
  it('deve criar compositor válido normalizando espaços no nome', () => {
    // Arrange
    const dados = {
      nome: '  Frédéric Chopin  ',
      anoNascimento: 1810,
      anoFalecimento: 1849,
    };

    // Act
    const compositor = Compositor.criar(dados, 2026);

    // Assert
    expect(compositor.id).toBeNull();
    expect(compositor.nome).toBe('Frédéric Chopin');
    expect(compositor.anoNascimento).toBe(1810);
    expect(compositor.anoFalecimento).toBe(1849);
  });

  it('deve rejeitar nome vazio ou maior que 255 caracteres', () => {
    // Arrange
    const nomeVazio = { nome: '   ' };
    const nomeGrande = { nome: 'A'.repeat(256) };

    // Act & Assert
    expect(() => Compositor.criar(nomeVazio, 2026)).toThrow(
      DomainValidationError,
    );
    expect(() => Compositor.criar(nomeGrande, 2026)).toThrow(
      DomainValidationError,
    );
  });

  it('deve rejeitar ano de falecimento anterior ao nascimento', () => {
    // Arrange
    const dados = {
      nome: 'Heitor Villa-Lobos',
      anoNascimento: 1887,
      anoFalecimento: 1880,
    };

    // Act & Assert
    expect(() => Compositor.criar(dados, 2026)).toThrow(
      'O falecimento não pode ser anterior ao nascimento',
    );
  });

  it('deve atualizar mantendo o id original', () => {
    // Arrange
    const compositor = Compositor.reconstituir({
      id: 7,
      nome: 'J. S. Bach',
      anoNascimento: 1685,
      anoFalecimento: 1750,
    });

    // Act
    compositor.atualizar(
      {
        nome: 'Johann Sebastian Bach',
        anoNascimento: 1685,
        anoFalecimento: 1750,
      },
      2026,
    );

    // Assert
    expect(compositor.id).toBe(7);
    expect(compositor.nome).toBe('Johann Sebastian Bach');
  });
});
