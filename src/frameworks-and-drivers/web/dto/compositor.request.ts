import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, MaxLength } from 'class-validator';

export class SaveCompositorRequest {
  @ApiProperty({ example: 'Frédéric Chopin', maxLength: 255 })
  @IsString()
  @MaxLength(255)
  nome: string;

  @ApiPropertyOptional({ example: 1810, nullable: true })
  @IsOptional()
  @IsInt()
  anoNascimento?: number | null;

  @ApiPropertyOptional({ example: 1849, nullable: true })
  @IsOptional()
  @IsInt()
  anoFalecimento?: number | null;
}
