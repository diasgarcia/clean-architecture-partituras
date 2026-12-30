import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import type { PaginatedResult } from '../../entities/pagination';
import type { SessoesEstudoAdapterController } from '../../interface-adapters/controllers/sessoes-estudo.adapter-controller';
import type {
  SessaoEstudoViewModel,
  TotalMinutosViewModel,
} from '../../interface-adapters/presenters/sessao-estudo.presenter';
import { SaveSessaoEstudoRequest } from './dto/sessao-estudo.request';

export const SESSOES_ESTUDO_ADAPTER_CONTROLLER = Symbol(
  'SESSOES_ESTUDO_ADAPTER_CONTROLLER',
);

@ApiTags('Sessões de Estudo')
@Controller('sessoes-estudo')
export class SessoesEstudoHttpController {
  constructor(
    @Inject(SESSOES_ESTUDO_ADAPTER_CONTROLLER)
    private readonly adapter: SessoesEstudoAdapterController,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Lista sessões de estudo (completo ou paginado com ?page=0)',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'size', required: false, type: Number })
  @ApiQuery({ name: 'busca', required: false, type: String })
  listar(
    @Query('page') page?: string,
    @Query('size') size?: string,
    @Query('busca') busca?: string,
  ): Promise<
    SessaoEstudoViewModel[] | PaginatedResult<SessaoEstudoViewModel>
  > {
    if (page !== undefined) {
      return this.adapter.listarPaginado({
        page: Number(page),
        size: size !== undefined ? Number(size) : 5,
        busca: busca ?? '',
      });
    }
    return this.adapter.listar();
  }

  @Get('compositor/:compositorId')
  @ApiOperation({ summary: 'Lista sessões de estudo por compositor' })
  buscarPorCompositor(
    @Param('compositorId', ParseIntPipe) compositorId: number,
  ): Promise<SessaoEstudoViewModel[]> {
    return this.adapter.buscarPorCompositor(compositorId);
  }

  @Get('partitura/:partituraId/total-minutos')
  @ApiOperation({
    summary: 'Soma o total de minutos estudados em uma partitura',
  })
  totalMinutosPorPartitura(
    @Param('partituraId', ParseIntPipe) partituraId: number,
  ): Promise<TotalMinutosViewModel> {
    return this.adapter.totalMinutosPorPartitura(partituraId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Busca sessão de estudo por ID' })
  buscar(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<SessaoEstudoViewModel> {
    return this.adapter.buscar(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Registra uma nova sessão de estudo' })
  criar(
    @Body() body: SaveSessaoEstudoRequest,
  ): Promise<SessaoEstudoViewModel> {
    return this.adapter.criar({
      partituraId: body.partituraId,
      data: body.data,
      minutos: body.minutos,
      observacoes: body.observacoes,
    });
  }

  @Put(':id')
  @ApiOperation({ summary: 'Atualiza uma sessão de estudo existente' })
  atualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: SaveSessaoEstudoRequest,
  ): Promise<SessaoEstudoViewModel> {
    return this.adapter.atualizar({
      id,
      partituraId: body.partituraId,
      data: body.data,
      minutos: body.minutos,
      observacoes: body.observacoes,
    });
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Exclui uma sessão de estudo' })
  excluir(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.adapter.excluir(id);
  }
}
