import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsInt,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';

export class SaveSessaoEstudoRequest {
  @ApiProperty({ example: 1 })
  @IsInt()
  @IsPositive()
  partituraId: number;

  @ApiProperty({ example: '2026-12-29', description: 'Data no formato YYYY-MM-DD' })
  @IsDateString()
  data: string;

  @ApiProperty({ example: 45 })
  @IsInt()
  @IsPositive()
  minutos: number;

  @ApiPropertyOptional({
    example: 'Foco nos compassos 17 a 32 com metrônomo a 80 BPM',
    maxLength: 1000,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  observacoes?: string | null;
}
