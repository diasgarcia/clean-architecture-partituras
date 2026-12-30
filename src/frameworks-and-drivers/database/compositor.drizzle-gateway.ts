import { Inject, Injectable } from '@nestjs/common';
import { asc, count, eq, ilike, sql } from 'drizzle-orm';
import { Compositor } from '../../entities/compositor';
import { DomainConflictError } from '../../entities/errors';
import type {
  PaginatedResult,
  PaginationParams,
} from '../../entities/pagination';
import type { CompositorGateway } from '../../use-cases/gateways/compositor.gateway';
import {
  DRIZZLE_DB,
  type DrizzleDb,
  isForeignKeyViolation,
} from './database.module';
import { compositoresTable, type CompositorRow } from './schema';

@Injectable()
export class CompositorDrizzleGateway implements CompositorGateway {
  constructor(@Inject(DRIZZLE_DB) private readonly db: DrizzleDb) {}

  async listar(): Promise<Compositor[]> {
    const rows = await this.db
      .select()
      .from(compositoresTable)
      .orderBy(asc(compositoresTable.id));

    return rows.map((row) => this.toEntity(row));
  }

  async listarPaginado(
    params: PaginationParams,
  ): Promise<PaginatedResult<Compositor>> {
    const filtro = params.busca
      ? ilike(compositoresTable.nome, `%${params.busca}%`)
      : undefined;

    const [{ total }] = await this.db
      .select({ total: count() })
      .from(compositoresTable)
      .where(filtro);

    const rows = await this.db
      .select()
      .from(compositoresTable)
      .where(filtro)
      .orderBy(asc(compositoresTable.id))
      .offset(params.page * params.size)
      .limit(params.size);

    return {
      conteudo: rows.map((row) => this.toEntity(row)),
      total: Number(total),
    };
  }

  async buscarPorId(id: number): Promise<Compositor | null> {
    const [row] = await this.db
      .select()
      .from(compositoresTable)
      .where(eq(compositoresTable.id, id))
      .limit(1);

    return row ? this.toEntity(row) : null;
  }

  async existePorId(id: number): Promise<boolean> {
    const [row] = await this.db
      .select({ id: compositoresTable.id })
      .from(compositoresTable)
      .where(eq(compositoresTable.id, id))
      .limit(1);

    return row !== undefined;
  }

  async possuiPartiturasVinculadas(id: number): Promise<boolean> {
    const resultado = await this.db.execute(
      sql`SELECT 1 FROM partituras WHERE compositor_id = ${id} LIMIT 1`,
    );
    return resultado.rows.length > 0;
  }

  async salvar(compositor: Compositor): Promise<Compositor> {
    if (compositor.id === null) {
      const [criado] = await this.db
        .insert(compositoresTable)
        .values({
          nome: compositor.nome,
          anoNascimento: compositor.anoNascimento,
          anoFalecimento: compositor.anoFalecimento,
        })
        .returning();

      return this.toEntity(criado);
    }

    const [atualizado] = await this.db
      .update(compositoresTable)
      .set({
        nome: compositor.nome,
        anoNascimento: compositor.anoNascimento,
        anoFalecimento: compositor.anoFalecimento,
      })
      .where(eq(compositoresTable.id, compositor.id))
      .returning();

    return this.toEntity(atualizado);
  }

  async excluir(id: number): Promise<void> {
    try {
      await this.db
        .delete(compositoresTable)
        .where(eq(compositoresTable.id, id));
    } catch (error) {
      if (isForeignKeyViolation(error)) {
        throw new DomainConflictError(
          'Exclua ou transfira as partituras deste compositor antes de excluí-lo',
        );
      }
      throw error;
    }
  }

  private toEntity(row: CompositorRow): Compositor {
    return Compositor.reconstituir({
      id: row.id,
      nome: row.nome,
      anoNascimento: row.anoNascimento,
      anoFalecimento: row.anoFalecimento,
    });
  }
}
