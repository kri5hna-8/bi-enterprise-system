import { IsString, IsEnum, IsOptional, IsObject } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DataSourceType } from '@prisma/client';

export class CreateDataSourceDto {
  @ApiProperty({ example: 'Sales Database' })
  @IsString()
  name: string;

  @ApiProperty({ enum: DataSourceType })
  @IsEnum(DataSourceType)
  type: DataSourceType;

  @ApiProperty()
  @IsObject()
  connection: Record<string, any>;

  @ApiPropertyOptional()
  @IsObject()
  @IsOptional()
  schema?: Record<string, any>;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  syncFrequency?: number;
}