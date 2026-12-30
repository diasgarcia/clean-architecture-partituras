import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';
import { Dificuldade } from '../../../entities/dificuldade';

export class SavePartituraRequest {
  @ApiProperty({ example: 'Noturno Op. 9 No. 2', maxLength: 255 })
  @IsString()
  @MaxLength(255)
  titulo: string;

  @ApiPropertyOptional({ example: 'Piano', maxLength: 255, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  instrumento?: string | null;

  @ApiPropertyOptional({
    enum: Dificuldade,
    example: Dificuldade.INTERMEDIARIO,
    nullable: true,
  })
  @IsOptional()
  @IsEnum(Dificuldade)
  dificuldade?: Dificuldade | null;

  @ApiPropertyOptional({ example: 'EM_ESTUDO', maxLength: 100, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  status?: string | null;

  @ApiPropertyOptional({
    example: '/pdfs/chopin-op9-no2.pdf',
    maxLength: 500,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  caminhoPdf?: string | null;

  @ApiProperty({ example: 1 })
  @IsInt()
  @IsPositive()
  compositorId: number;
}
