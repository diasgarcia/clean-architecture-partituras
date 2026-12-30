import { Inject, Injectable } from '@nestjs/common';
import { asc, count, eq, ilike, or, sql } from 'drizzle-orm';
import { Dificuldade } from '../../entities/dificuldade';
import { DomainConflictError } from '../../entities/errors';
import type {
  PaginatedResult,
  PaginationParams,
} from '../../entities/pagination';
import { Partitura } from '../../entities/partitura';
import type { PartituraGateway } from '../../use-cases/gateways/partitura.gateway';
import type { PartituraOutput } from '../../use-cases/ports/partitura.output';
import {
  DRIZZLE_DB,
  type DrizzleDb,
  isForeignKeyViolation,
} from './database.module';
import { compositoresTable, partiturasTable } from './schema';

@Injectable()
export class PartituraDrizzleGateway implements PartituraGateway {
  constructor(@Inject(DRIZZLE_DB) private readonly db: DrizzleDb) {}

  async listar(): Promise<PartituraOutput[]> {
    const rows = await this.baseSelect().orderBy(asc(partiturasTable.id));
    return rows.map((row) => this.toReadModel(row));
  }

  async listarPaginado(
    params: PaginationParams,
  ): Promise<PaginatedResult<PartituraOutput>> {
    const filtro = params.busca
      ? or(
          ilike(partiturasTable.titulo, `%${params.busca}%`),
          ilike(compositoresTable.nome, `%${params.busca}%`),
        )
      : undefined;

    const [{ total }] = await this.db
      .select({ total: count() })
      .from(partiturasTable)
      .leftJoin(
        compositoresTable,
        eq(compositoresTable.id, partiturasTable.compositorId),
      )
      .where(filtro);

    const rows = await this.baseSelect()
      .where(filtro)
      .orderBy(asc(partiturasTable.id))
      .offset(params.page * params.size)
      .limit(params.size);

    return {
      conteudo: rows.map((row) => this.toReadModel(row)),
      total: Number(total),
    };
  }

  async buscarDetalhePorId(id: number): Promise<PartituraOutput | null> {
    const [row] = await this.baseSelect()
      .where(eq(partiturasTable.id, id))
      .limit(1);

    return row ? this.toReadModel(row) : null;
  }

  async buscarPorId(id: number): Promise<Partitura | null> {
    const [row] = await this.db
      .select()
      .from(partiturasTable)
      .where(eq(partiturasTable.id, id))
      .limit(1);

    if (!row) {
      return null;
    }

    return Partitura.reconstituir({
      id: row.id,
      titulo: row.titulo,
      instrumento: row.instrumento,
      dificuldade: (row.dificuldade as Dificuldade | null) ?? null,
      status: row.status,
      caminhoPdf: row.caminhoPdf,
      compositorId: row.compositorId,
    });
  }

  async existePorId(id: number): Promise<boolean> {
    const [row] = await this.db
      .select({ id: partiturasTable.id })
      .from(partiturasTable)
      .where(eq(partiturasTable.id, id))
      .limit(1);

    return row !== undefined;
  }

  async possuiSessoesVinculadas(id: number): Promise<boolean> {
    const resultado = await this.db.execute(
      sql`SELECT 1 FROM sessoes_estudo WHERE partitura_id = ${id} LIMIT 1`,
    );
    return resultado.rows.length > 0;
  }

  async salvar(partitura: Partitura): Promise<PartituraOutput> {
    let savedId: number;

    if (partitura.id === null) {
      const [criada] = await this.db
        .insert(partiturasTable)
        .values({
          titulo: partitura.titulo,
          instrumento: partitura.instrumento,
          dificuldade: partitura.dificuldade,
          status: partitura.status,
          caminhoPdf: partitura.caminhoPdf,
          compositorId: partitura.compositorId,
        })
        .returning({ id: partiturasTable.id });

      savedId = criada.id;
    } else {
      const [atualizada] = await this.db
        .update(partiturasTable)
        .set({
          titulo: partitura.titulo,
          instrumento: partitura.instrumento,
          dificuldade: partitura.dificuldade,
          status: partitura.status,
          caminhoPdf: partitura.caminhoPdf,
          compositorId: partitura.compositorId,
        })
        .where(eq(partiturasTable.id, partitura.id))
        .returning({ id: partiturasTable.id });

      savedId = atualizada.id;
    }

    const hidratada = await this.buscarDetalhePorId(savedId);
    if (!hidratada) {
      throw new Error('Falha ao recarregar partitura salva');
    }
    return hidratada;
  }

  async excluir(id: number): Promise<void> {
    try {
      await this.db.delete(partiturasTable).where(eq(partiturasTable.id, id));
    } catch (error) {
      if (isForeignKeyViolation(error)) {
        throw new DomainConflictError(
          'Exclua ou transfira as sessões de estudo desta partitura antes de excluí-la',
        );
      }
      throw error;
    }
  }

  private baseSelect() {
    return this.db
      .select({
        id: partiturasTable.id,
        titulo: partiturasTable.titulo,
        instrumento: partiturasTable.instrumento,
        dificuldade: partiturasTable.dificuldade,
        status: partiturasTable.status,
        caminhoPdf: partiturasTable.caminhoPdf,
        compositorId: partiturasTable.compositorId,
        compositorNome: compositoresTable.nome,
      })
      .from(partiturasTable)
      .leftJoin(
        compositoresTable,
        eq(compositoresTable.id, partiturasTable.compositorId),
      );
  }

  private toReadModel(row: {
    id: number;
    titulo: string;
    instrumento: string | null;
    dificuldade: string | null;
    status: string | null;
    caminhoPdf: string | null;
    compositorId: number;
    compositorNome: string | null;
  }): PartituraOutput {
    return {
      id: row.id,
      titulo: row.titulo,
      instrumento: row.instrumento,
      dificuldade: (row.dificuldade as Dificuldade | null) ?? null,
      status: row.status,
      caminhoPdf: row.caminhoPdf,
      compositorId: row.compositorId,
      compositorNome: row.compositorNome,
    };
  }
}
