import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CompositorDrizzleGateway } from '../frameworks-and-drivers/database/compositor.drizzle-gateway';
import { DatabaseModule } from '../frameworks-and-drivers/database/database.module';
import { PartituraDrizzleGateway } from '../frameworks-and-drivers/database/partitura.drizzle-gateway';
import { SessaoEstudoDrizzleGateway } from '../frameworks-and-drivers/database/sessao-estudo.drizzle-gateway';
import {
  COMPOSITORES_ADAPTER_CONTROLLER,
  CompositoresHttpController,
} from '../frameworks-and-drivers/web/compositores.http-controller';
import {
  PARTITURAS_ADAPTER_CONTROLLER,
  PartiturasHttpController,
} from '../frameworks-and-drivers/web/partituras.http-controller';
import {
  SESSOES_ESTUDO_ADAPTER_CONTROLLER,
  SessoesEstudoHttpController,
} from '../frameworks-and-drivers/web/sessoes-estudo.http-controller';
import { CompositoresAdapterController } from '../interface-adapters/controllers/compositores.adapter-controller';
import { PartiturasAdapterController } from '../interface-adapters/controllers/partituras.adapter-controller';
import { SessoesEstudoAdapterController } from '../interface-adapters/controllers/sessoes-estudo.adapter-controller';
import {
  ATUALIZAR_COMPOSITOR_INPUT_BOUNDARY,
  type AtualizarCompositorInputBoundary,
  AtualizarCompositorInteractor,
} from '../use-cases/compositores/atualizar-compositor.use-case';
import {
  BUSCAR_COMPOSITOR_INPUT_BOUNDARY,
  type BuscarCompositorInputBoundary,
  BuscarCompositorInteractor,
} from '../use-cases/compositores/buscar-compositor.use-case';
import {
  CRIAR_COMPOSITOR_INPUT_BOUNDARY,
  type CriarCompositorInputBoundary,
  CriarCompositorInteractor,
} from '../use-cases/compositores/criar-compositor.use-case';
import {
  EXCLUIR_COMPOSITOR_INPUT_BOUNDARY,
  type ExcluirCompositorInputBoundary,
  ExcluirCompositorInteractor,
} from '../use-cases/compositores/excluir-compositor.use-case';
import {
  LISTAR_COMPOSITORES_INPUT_BOUNDARY,
  type ListarCompositoresInputBoundary,
  ListarCompositoresInteractor,
} from '../use-cases/compositores/listar-compositores.use-case';
import {
  LISTAR_COMPOSITORES_PAGINADO_INPUT_BOUNDARY,
  type ListarCompositoresPaginadoInputBoundary,
  ListarCompositoresPaginadoInteractor,
} from '../use-cases/compositores/listar-compositores-paginado.use-case';
import {
  COMPOSITOR_GATEWAY,
  type CompositorGateway,
} from '../use-cases/gateways/compositor.gateway';
import {
  PARTITURA_GATEWAY,
  type PartituraGateway,
} from '../use-cases/gateways/partitura.gateway';
import {
  SESSAO_ESTUDO_GATEWAY,
  type SessaoEstudoGateway,
} from '../use-cases/gateways/sessao-estudo.gateway';
import {
  ATUALIZAR_PARTITURA_INPUT_BOUNDARY,
  type AtualizarPartituraInputBoundary,
  AtualizarPartituraInteractor,
} from '../use-cases/partituras/atualizar-partitura.use-case';
import {
  BUSCAR_PARTITURA_INPUT_BOUNDARY,
  type BuscarPartituraInputBoundary,
  BuscarPartituraInteractor,
} from '../use-cases/partituras/buscar-partitura.use-case';
import {
  CRIAR_PARTITURA_INPUT_BOUNDARY,
  type CriarPartituraInputBoundary,
  CriarPartituraInteractor,
} from '../use-cases/partituras/criar-partitura.use-case';
import {
  EXCLUIR_PARTITURA_INPUT_BOUNDARY,
  type ExcluirPartituraInputBoundary,
  ExcluirPartituraInteractor,
} from '../use-cases/partituras/excluir-partitura.use-case';
import {
  LISTAR_PARTITURAS_INPUT_BOUNDARY,
  type ListarPartiturasInputBoundary,
  ListarPartiturasInteractor,
} from '../use-cases/partituras/listar-partituras.use-case';
import {
  LISTAR_PARTITURAS_PAGINADO_INPUT_BOUNDARY,
  type ListarPartiturasPaginadoInputBoundary,
  ListarPartiturasPaginadoInteractor,
} from '../use-cases/partituras/listar-partituras-paginado.use-case';
import {
  ATUALIZAR_SESSAO_ESTUDO_INPUT_BOUNDARY,
  type AtualizarSessaoEstudoInputBoundary,
  AtualizarSessaoEstudoInteractor,
} from '../use-cases/sessoes-estudo/atualizar-sessao-estudo.use-case';
import {
  BUSCAR_SESSAO_ESTUDO_INPUT_BOUNDARY,
  type BuscarSessaoEstudoInputBoundary,
  BuscarSessaoEstudoInteractor,
} from '../use-cases/sessoes-estudo/buscar-sessao-estudo.use-case';
import {
  BUSCAR_SESSOES_POR_COMPOSITOR_INPUT_BOUNDARY,
  type BuscarSessoesPorCompositorInputBoundary,
  BuscarSessoesPorCompositorInteractor,
} from '../use-cases/sessoes-estudo/buscar-sessoes-por-compositor.use-case';
import {
  CALCULAR_TOTAL_MINUTOS_PARTITURA_INPUT_BOUNDARY,
  type CalcularTotalMinutosPartituraInputBoundary,
  CalcularTotalMinutosPartituraInteractor,
} from '../use-cases/sessoes-estudo/calcular-total-minutos-partitura.use-case';
import {
  CRIAR_SESSAO_ESTUDO_INPUT_BOUNDARY,
  type CriarSessaoEstudoInputBoundary,
  CriarSessaoEstudoInteractor,
} from '../use-cases/sessoes-estudo/criar-sessao-estudo.use-case';
import {
  EXCLUIR_SESSAO_ESTUDO_INPUT_BOUNDARY,
  type ExcluirSessaoEstudoInputBoundary,
  ExcluirSessaoEstudoInteractor,
} from '../use-cases/sessoes-estudo/excluir-sessao-estudo.use-case';
import {
  LISTAR_SESSOES_ESTUDO_INPUT_BOUNDARY,
  type ListarSessoesEstudoInputBoundary,
  ListarSessoesEstudoInteractor,
} from '../use-cases/sessoes-estudo/listar-sessoes-estudo.use-case';
import {
  LISTAR_SESSOES_ESTUDO_PAGINADO_INPUT_BOUNDARY,
  type ListarSessoesEstudoPaginadoInputBoundary,
  ListarSessoesEstudoPaginadoInteractor,
} from '../use-cases/sessoes-estudo/listar-sessoes-estudo-paginado.use-case';

/**
 * The Main Component (Clean Architecture, Cap. 26):
 * Unico lugar que conhece todas as camadas para instanciar Interactors,
 * ligar Gateways (Drizzle) e conectar os Controllers aos Input Boundaries.
 */
@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), DatabaseModule],
  controllers: [
    CompositoresHttpController,
    PartiturasHttpController,
    SessoesEstudoHttpController,
  ],
  providers: [
    // Gateways (Data Access Adapters -> Drizzle)
    { provide: COMPOSITOR_GATEWAY, useClass: CompositorDrizzleGateway },
    { provide: PARTITURA_GATEWAY, useClass: PartituraDrizzleGateway },
    { provide: SESSAO_ESTUDO_GATEWAY, useClass: SessaoEstudoDrizzleGateway },

    // Use Cases — Compositores
    {
      provide: LISTAR_COMPOSITORES_INPUT_BOUNDARY,
      inject: [COMPOSITOR_GATEWAY],
      useFactory: (gw: CompositorGateway) =>
        new ListarCompositoresInteractor(gw),
    },
    {
      provide: LISTAR_COMPOSITORES_PAGINADO_INPUT_BOUNDARY,
      inject: [COMPOSITOR_GATEWAY],
      useFactory: (gw: CompositorGateway) =>
        new ListarCompositoresPaginadoInteractor(gw),
    },
    {
      provide: BUSCAR_COMPOSITOR_INPUT_BOUNDARY,
      inject: [COMPOSITOR_GATEWAY],
      useFactory: (gw: CompositorGateway) => new BuscarCompositorInteractor(gw),
    },
    {
      provide: CRIAR_COMPOSITOR_INPUT_BOUNDARY,
      inject: [COMPOSITOR_GATEWAY],
      useFactory: (gw: CompositorGateway) => new CriarCompositorInteractor(gw),
    },
    {
      provide: ATUALIZAR_COMPOSITOR_INPUT_BOUNDARY,
      inject: [COMPOSITOR_GATEWAY],
      useFactory: (gw: CompositorGateway) =>
        new AtualizarCompositorInteractor(gw),
    },
    {
      provide: EXCLUIR_COMPOSITOR_INPUT_BOUNDARY,
      inject: [COMPOSITOR_GATEWAY],
      useFactory: (gw: CompositorGateway) =>
        new ExcluirCompositorInteractor(gw),
    },

    // Use Cases — Partituras
    {
      provide: LISTAR_PARTITURAS_INPUT_BOUNDARY,
      inject: [PARTITURA_GATEWAY],
      useFactory: (gw: PartituraGateway) => new ListarPartiturasInteractor(gw),
    },
    {
      provide: LISTAR_PARTITURAS_PAGINADO_INPUT_BOUNDARY,
      inject: [PARTITURA_GATEWAY],
      useFactory: (gw: PartituraGateway) =>
        new ListarPartiturasPaginadoInteractor(gw),
    },
    {
      provide: BUSCAR_PARTITURA_INPUT_BOUNDARY,
      inject: [PARTITURA_GATEWAY],
      useFactory: (gw: PartituraGateway) => new BuscarPartituraInteractor(gw),
    },
    {
      provide: CRIAR_PARTITURA_INPUT_BOUNDARY,
      inject: [PARTITURA_GATEWAY, COMPOSITOR_GATEWAY],
      useFactory: (pGw: PartituraGateway, cGw: CompositorGateway) =>
        new CriarPartituraInteractor(pGw, cGw),
    },
    {
      provide: ATUALIZAR_PARTITURA_INPUT_BOUNDARY,
      inject: [PARTITURA_GATEWAY, COMPOSITOR_GATEWAY],
      useFactory: (pGw: PartituraGateway, cGw: CompositorGateway) =>
        new AtualizarPartituraInteractor(pGw, cGw),
    },
    {
      provide: EXCLUIR_PARTITURA_INPUT_BOUNDARY,
      inject: [PARTITURA_GATEWAY],
      useFactory: (gw: PartituraGateway) => new ExcluirPartituraInteractor(gw),
    },

    // Use Cases — Sessoes de Estudo
    {
      provide: LISTAR_SESSOES_ESTUDO_INPUT_BOUNDARY,
      inject: [SESSAO_ESTUDO_GATEWAY],
      useFactory: (gw: SessaoEstudoGateway) =>
        new ListarSessoesEstudoInteractor(gw),
    },
    {
      provide: LISTAR_SESSOES_ESTUDO_PAGINADO_INPUT_BOUNDARY,
      inject: [SESSAO_ESTUDO_GATEWAY],
      useFactory: (gw: SessaoEstudoGateway) =>
        new ListarSessoesEstudoPaginadoInteractor(gw),
    },
    {
      provide: BUSCAR_SESSAO_ESTUDO_INPUT_BOUNDARY,
      inject: [SESSAO_ESTUDO_GATEWAY],
      useFactory: (gw: SessaoEstudoGateway) =>
        new BuscarSessaoEstudoInteractor(gw),
    },
    {
      provide: BUSCAR_SESSOES_POR_COMPOSITOR_INPUT_BOUNDARY,
      inject: [SESSAO_ESTUDO_GATEWAY, COMPOSITOR_GATEWAY],
      useFactory: (sGw: SessaoEstudoGateway, cGw: CompositorGateway) =>
        new BuscarSessoesPorCompositorInteractor(sGw, cGw),
    },
    {
      provide: CALCULAR_TOTAL_MINUTOS_PARTITURA_INPUT_BOUNDARY,
      inject: [SESSAO_ESTUDO_GATEWAY, PARTITURA_GATEWAY],
      useFactory: (sGw: SessaoEstudoGateway, pGw: PartituraGateway) =>
        new CalcularTotalMinutosPartituraInteractor(sGw, pGw),
    },
    {
      provide: CRIAR_SESSAO_ESTUDO_INPUT_BOUNDARY,
      inject: [SESSAO_ESTUDO_GATEWAY, PARTITURA_GATEWAY],
      useFactory: (sGw: SessaoEstudoGateway, pGw: PartituraGateway) =>
        new CriarSessaoEstudoInteractor(sGw, pGw),
    },
    {
      provide: ATUALIZAR_SESSAO_ESTUDO_INPUT_BOUNDARY,
      inject: [SESSAO_ESTUDO_GATEWAY, PARTITURA_GATEWAY],
      useFactory: (sGw: SessaoEstudoGateway, pGw: PartituraGateway) =>
        new AtualizarSessaoEstudoInteractor(sGw, pGw),
    },
    {
      provide: EXCLUIR_SESSAO_ESTUDO_INPUT_BOUNDARY,
      inject: [SESSAO_ESTUDO_GATEWAY],
      useFactory: (gw: SessaoEstudoGateway) =>
        new ExcluirSessaoEstudoInteractor(gw),
    },

    // Interface Adapter Controllers (puros, sem NestJS)
    {
      provide: COMPOSITORES_ADAPTER_CONTROLLER,
      inject: [
        LISTAR_COMPOSITORES_INPUT_BOUNDARY,
        LISTAR_COMPOSITORES_PAGINADO_INPUT_BOUNDARY,
        BUSCAR_COMPOSITOR_INPUT_BOUNDARY,
        CRIAR_COMPOSITOR_INPUT_BOUNDARY,
        ATUALIZAR_COMPOSITOR_INPUT_BOUNDARY,
        EXCLUIR_COMPOSITOR_INPUT_BOUNDARY,
      ],
      useFactory: (
        listar: ListarCompositoresInputBoundary,
        listarPaginado: ListarCompositoresPaginadoInputBoundary,
        buscar: BuscarCompositorInputBoundary,
        criar: CriarCompositorInputBoundary,
        atualizar: AtualizarCompositorInputBoundary,
        excluir: ExcluirCompositorInputBoundary,
      ) =>
        new CompositoresAdapterController(
          listar,
          listarPaginado,
          buscar,
          criar,
          atualizar,
          excluir,
        ),
    },
    {
      provide: PARTITURAS_ADAPTER_CONTROLLER,
      inject: [
        LISTAR_PARTITURAS_INPUT_BOUNDARY,
        LISTAR_PARTITURAS_PAGINADO_INPUT_BOUNDARY,
        BUSCAR_PARTITURA_INPUT_BOUNDARY,
        CRIAR_PARTITURA_INPUT_BOUNDARY,
        ATUALIZAR_PARTITURA_INPUT_BOUNDARY,
        EXCLUIR_PARTITURA_INPUT_BOUNDARY,
      ],
      useFactory: (
        listar: ListarPartiturasInputBoundary,
        listarPaginado: ListarPartiturasPaginadoInputBoundary,
        buscar: BuscarPartituraInputBoundary,
        criar: CriarPartituraInputBoundary,
        atualizar: AtualizarPartituraInputBoundary,
        excluir: ExcluirPartituraInputBoundary,
      ) =>
        new PartiturasAdapterController(
          listar,
          listarPaginado,
          buscar,
          criar,
          atualizar,
          excluir,
        ),
    },
    {
      provide: SESSOES_ESTUDO_ADAPTER_CONTROLLER,
      inject: [
        LISTAR_SESSOES_ESTUDO_INPUT_BOUNDARY,
        LISTAR_SESSOES_ESTUDO_PAGINADO_INPUT_BOUNDARY,
        BUSCAR_SESSAO_ESTUDO_INPUT_BOUNDARY,
        BUSCAR_SESSOES_POR_COMPOSITOR_INPUT_BOUNDARY,
        CALCULAR_TOTAL_MINUTOS_PARTITURA_INPUT_BOUNDARY,
        CRIAR_SESSAO_ESTUDO_INPUT_BOUNDARY,
        ATUALIZAR_SESSAO_ESTUDO_INPUT_BOUNDARY,
        EXCLUIR_SESSAO_ESTUDO_INPUT_BOUNDARY,
      ],
      useFactory: (
        listar: ListarSessoesEstudoInputBoundary,
        listarPaginado: ListarSessoesEstudoPaginadoInputBoundary,
        buscar: BuscarSessaoEstudoInputBoundary,
        buscarPorCompositor: BuscarSessoesPorCompositorInputBoundary,
        calcularTotalMinutos: CalcularTotalMinutosPartituraInputBoundary,
        criar: CriarSessaoEstudoInputBoundary,
        atualizar: AtualizarSessaoEstudoInputBoundary,
        excluir: ExcluirSessaoEstudoInputBoundary,
      ) =>
        new SessoesEstudoAdapterController(
          listar,
          listarPaginado,
          buscar,
          buscarPorCompositor,
          calcularTotalMinutos,
          criar,
          atualizar,
          excluir,
        ),
    },
  ],
})
export class AppModule {}
