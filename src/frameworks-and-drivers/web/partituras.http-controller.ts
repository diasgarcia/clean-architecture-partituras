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
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { PaginatedResult } from '../../entities/pagination';
import type { PartiturasAdapterController } from '../../interface-adapters/controllers/partituras.adapter-controller';
import type { PartituraViewModel } from '../../interface-adapters/presenters/partitura.presenter';
import { PaginationQueryRequest } from './dto/pagination.query';
import { SavePartituraRequest } from './dto/partitura.request';

export const PARTITURAS_ADAPTER_CONTROLLER = Symbol(
  'PARTITURAS_ADAPTER_CONTROLLER',
);

@ApiTags('Partituras')
@Controller('partituras')
export class PartiturasHttpController {
  constructor(
    @Inject(PARTITURAS_ADAPTER_CONTROLLER)
    private readonly adapter: PartiturasAdapterController,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Lista partituras (completo ou paginado com ?page=0)',
  })
  listar(
    @Query() query: PaginationQueryRequest,
  ): Promise<PartituraViewModel[] | PaginatedResult<PartituraViewModel>> {
    if (query.page !== undefined) {
      return this.adapter.listarPaginado({
        page: query.page,
        size: query.size ?? 5,
        busca: query.busca ?? '',
      });
    }
    return this.adapter.listar();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Busca partitura por ID' })
  buscar(@Param('id', ParseIntPipe) id: number): Promise<PartituraViewModel> {
    return this.adapter.buscar(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Cadastra uma nova partitura' })
  criar(@Body() body: SavePartituraRequest): Promise<PartituraViewModel> {
    return this.adapter.criar({
      titulo: body.titulo,
      instrumento: body.instrumento,
      dificuldade: body.dificuldade,
      status: body.status,
      caminhoPdf: body.caminhoPdf,
      compositorId: body.compositorId,
    });
  }

  @Put(':id')
  @ApiOperation({ summary: 'Atualiza uma partitura existente' })
  atualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: SavePartituraRequest,
  ): Promise<PartituraViewModel> {
    return this.adapter.atualizar({
      id,
      titulo: body.titulo,
      instrumento: body.instrumento,
      dificuldade: body.dificuldade,
      status: body.status,
      caminhoPdf: body.caminhoPdf,
      compositorId: body.compositorId,
    });
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Exclui uma partitura sem sessões de estudo vinculadas',
  })
  excluir(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.adapter.excluir(id);
  }
}
