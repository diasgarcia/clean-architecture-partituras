import { Inject, Injectable } from '@nestjs/common';
import { asc, count, eq, ilike, sql } from 'drizzle-orm';
import type {
  PaginatedResult,
  PaginationParams,
} from '../../entities/pagination';
import { SessaoEstudo } from '../../entities/sessao-estudo';
import type { SessaoEstudoGateway } from '../../use-cases/gateways/sessao-estudo.gateway';
import type { SessaoEstudoOutput } from '../../use-cases/ports/sessao-estudo.output';
import { DRIZZLE_DB, type DrizzleDb } from './database.module';
import { compositoresTable, partiturasTable, sessoesEstudoTable } from './schema';

@Injectable()
export class SessaoEstudoDrizzleGateway implements SessaoEstudoGateway {
  constructor(@Inject(DRIZZLE_DB) private readonly db: DrizzleDb) {}

  async listar(): Promise<SessaoEstudoOutput[]> {
    const rows = await this.baseSelect().orderBy(
      asc(sessoesEstudoTable.data),
      asc(sessoesEstudoTable.id),
    );

    return rows.map((row) => this.toReadModel(row));
  }

  async listarPaginado(
    params: PaginationParams,
  ): Promise<PaginatedResult<SessaoEstudoOutput>> {
    const filtro = params.busca
      ? ilike(partiturasTable.titulo, `%${params.busca}%`)
      : undefined;

    const [{ total }] = await this.db
      .select({ total: count() })
      .from(sessoesEstudoTable)
      .leftJoin(
        partiturasTable,
        eq(partiturasTable.id, sessoesEstudoTable.partituraId),
      )
      .where(filtro);

    const rows = await this.baseSelect()
      .where(filtro)
      .orderBy(asc(sessoesEstudoTable.data), asc(sessoesEstudoTable.id))
      .offset(params.page * params.size)
      .limit(params.size);

    return {
      conteudo: rows.map((row) => this.toReadModel(row)),
      total: Number(total),
    };
  }

  async buscarDetalhePorId(id: number): Promise<SessaoEstudoOutput | null> {
    const [row] = await this.baseSelect()
      .where(eq(sessoesEstudoTable.id, id))
      .limit(1);

    return row ? this.toReadModel(row) : null;
  }

  async buscarPorId(id: number): Promise<SessaoEstudo | null> {
    const [row] = await this.db
      .select()
      .from(sessoesEstudoTable)
      .where(eq(sessoesEstudoTable.id, id))
      .limit(1);

    if (!row) {
      return null;
    }

    return SessaoEstudo.reconstituir({
      id: row.id,
      partituraId: row.partituraId,
      data: row.data,
      minutos: row.minutos,
      observacoes: row.observacoes,
    });
  }

  async buscarPorCompositor(
    compositorId: number,
  ): Promise<SessaoEstudoOutput[]> {
    const rows = await this.baseSelect()
      .where(eq(partiturasTable.compositorId, compositorId))
      .orderBy(asc(sessoesEstudoTable.data), asc(sessoesEstudoTable.id));

    return rows.map((row) => this.toReadModel(row));
  }

  async totalMinutosPorPartitura(partituraId: number): Promise<number> {
    const [row] = await this.db
      .select({
        total: sql<number>`COALESCE(SUM(${sessoesEstudoTable.minutos}), 0)::int`,
      })
      .from(sessoesEstudoTable)
      .where(eq(sessoesEstudoTable.partituraId, partituraId));

    return Number(row?.total ?? 0);
  }

  async salvar(sessao: SessaoEstudo): Promise<SessaoEstudoOutput> {
    let savedId: number;

    if (sessao.id === null) {
      const [criada] = await this.db
        .insert(sessoesEstudoTable)
        .values({
          partituraId: sessao.partituraId,
          data: sessao.data,
          minutos: sessao.minutos,
          observacoes: sessao.observacoes,
        })
        .returning({ id: sessoesEstudoTable.id });

      savedId = criada.id;
    } else {
      const [atualizada] = await this.db
        .update(sessoesEstudoTable)
        .set({
          partituraId: sessao.partituraId,
          data: sessao.data,
          minutos: sessao.minutos,
          observacoes: sessao.observacoes,
        })
        .where(eq(sessoesEstudoTable.id, sessao.id))
        .returning({ id: sessoesEstudoTable.id });

      savedId = atualizada.id;
    }

    const hidratada = await this.buscarDetalhePorId(savedId);
    if (!hidratada) {
      throw new Error('Falha ao recarregar sessão de estudo salva');
    }
    return hidratada;
  }

  async excluir(id: number): Promise<void> {
    await this.db
      .delete(sessoesEstudoTable)
      .where(eq(sessoesEstudoTable.id, id));
  }

  private baseSelect() {
    return this.db
      .select({
        id: sessoesEstudoTable.id,
        partituraId: sessoesEstudoTable.partituraId,
        data: sessoesEstudoTable.data,
        minutos: sessoesEstudoTable.minutos,
        observacoes: sessoesEstudoTable.observacoes,
        partituraTitulo: partiturasTable.titulo,
        compositorNome: compositoresTable.nome,
      })
      .from(sessoesEstudoTable)
      .leftJoin(
        partiturasTable,
        eq(partiturasTable.id, sessoesEstudoTable.partituraId),
      )
      .leftJoin(
        compositoresTable,
        eq(compositoresTable.id, partiturasTable.compositorId),
      );
  }

  private toReadModel(row: {
    id: number;
    partituraId: number;
    data: string;
    minutos: number;
    observacoes: string | null;
    partituraTitulo: string | null;
    compositorNome: string | null;
  }): SessaoEstudoOutput {
    return {
      id: row.id,
      partituraId: row.partituraId,
      data: row.data,
      minutos: row.minutos,
      observacoes: row.observacoes,
      partituraTitulo: row.partituraTitulo,
      compositorNome: row.compositorNome,
    };
  }
}
