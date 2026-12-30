import { Dificuldade } from './dificuldade';
import { DomainValidationError } from './errors';
import { Partitura } from './partitura';

describe('Partitura (Circle 1 — Entity)', () => {
  it('deve criar partitura válida normalizando campos opcionais', () => {
    // Arrange
    const dados = {
      titulo: '  Noturno Op. 9 No. 2  ',
      instrumento: '  Piano  ',
      dificuldade: Dificuldade.INTERMEDIARIO,
      status: '   ',
      caminhoPdf: '/pdfs/chopin.pdf',
      compositorId: 1,
    };

    // Act
    const partitura = Partitura.criar(dados);

    // Assert
    expect(partitura.id).toBeNull();
    expect(partitura.titulo).toBe('Noturno Op. 9 No. 2');
    expect(partitura.instrumento).toBe('Piano');
    expect(partitura.dificuldade).toBe(Dificuldade.INTERMEDIARIO);
    expect(partitura.status).toBeNull();
    expect(partitura.compositorId).toBe(1);
  });

  it('deve rejeitar título vazio ou compositorId inválido', () => {
    // Arrange
    const tituloInvalido = { titulo: ' ', compositorId: 1 };
    const compositorInvalido = { titulo: 'Estudo Op. 10', compositorId: 0 };

    // Act & Assert
    expect(() => Partitura.criar(tituloInvalido)).toThrow(DomainValidationError);
    expect(() => Partitura.criar(compositorInvalido)).toThrow(
      DomainValidationError,
    );
  });

  it('deve rejeitar dificuldade fora do enum permitido', () => {
    // Arrange
    const dados = {
      titulo: 'Prelúdio em Dó Maior',
      dificuldade: 'EXPERT' as Dificuldade,
      compositorId: 1,
    };

    // Act & Assert
    expect(() => Partitura.criar(dados)).toThrow(DomainValidationError);
  });
});
