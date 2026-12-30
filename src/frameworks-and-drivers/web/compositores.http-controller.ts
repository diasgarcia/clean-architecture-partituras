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
import type { CompositoresAdapterController } from '../../interface-adapters/controllers/compositores.adapter-controller';
import type { CompositorViewModel } from '../../interface-adapters/presenters/compositor.presenter';
import { SaveCompositorRequest } from './dto/compositor.request';

export const COMPOSITORES_ADAPTER_CONTROLLER = Symbol(
  'COMPOSITORES_ADAPTER_CONTROLLER',
);

@ApiTags('Compositores')
@Controller('compositores')
export class CompositoresHttpController {
  constructor(
    @Inject(COMPOSITORES_ADAPTER_CONTROLLER)
    private readonly adapter: CompositoresAdapterController,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Lista compositores (completo ou paginado com ?page=0)',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'size', required: false, type: Number })
  @ApiQuery({ name: 'busca', required: false, type: String })
  listar(
    @Query('page') page?: string,
    @Query('size') size?: string,
    @Query('busca') busca?: string,
  ): Promise<CompositorViewModel[] | PaginatedResult<CompositorViewModel>> {
    if (page !== undefined) {
      return this.adapter.listarPaginado({
        page: Number(page),
        size: size !== undefined ? Number(size) : 5,
        busca: busca ?? '',
      });
    }
    return this.adapter.listar();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Busca compositor por ID' })
  buscar(@Param('id', ParseIntPipe) id: number): Promise<CompositorViewModel> {
    return this.adapter.buscar(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Cadastra um novo compositor' })
  criar(@Body() body: SaveCompositorRequest): Promise<CompositorViewModel> {
    return this.adapter.criar({
      nome: body.nome,
      anoNascimento: body.anoNascimento,
      anoFalecimento: body.anoFalecimento,
    });
  }

  @Put(':id')
  @ApiOperation({ summary: 'Atualiza um compositor existente' })
  atualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: SaveCompositorRequest,
  ): Promise<CompositorViewModel> {
    return this.adapter.atualizar({
      id,
      nome: body.nome,
      anoNascimento: body.anoNascimento,
      anoFalecimento: body.anoFalecimento,
    });
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Exclui um compositor sem partituras vinculadas' })
  excluir(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.adapter.excluir(id);
  }
}
