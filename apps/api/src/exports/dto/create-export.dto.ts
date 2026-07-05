import { IsString, IsEnum, IsUUID, IsOptional, IsObject } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ReportFormat } from '@prisma/client';

export class CreateExportDto {
  @ApiProperty({ example: 'Q1 Sales Report Export' })
  @IsString()
  name: string;

  @ApiProperty({ enum: ReportFormat })
  @IsEnum(ReportFormat)
  format: ReportFormat;

  @ApiProperty()
  @IsUUID()
  reportId: string;

  @ApiPropertyOptional()
  @IsObject()
  @IsOptional()
  filters?: Record<string, any>;

  @ApiPropertyOptional()
  @IsObject()
  @IsOptional()
  parameters?: Record<string, any>;
}