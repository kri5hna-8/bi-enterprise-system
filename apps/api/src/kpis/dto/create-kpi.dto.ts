import { IsString, IsOptional, IsNumber, IsUUID, IsBoolean, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateKpiDto {
  @ApiProperty({ example: 'Monthly Revenue' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'REV_001' })
  @IsString()
  code: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  formula?: string;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  targetValue?: number;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  warningThreshold?: number;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  criticalThreshold?: number;

  @ApiPropertyOptional({ example: '$' })
  @IsString()
  @IsOptional()
  unit?: string;

  @ApiPropertyOptional({ example: 'currency' })
  @IsString()
  @IsOptional()
  format?: string;

  @ApiPropertyOptional({ example: 'higher_is_better' })
  @IsString()
  @IsOptional()
  direction?: string;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  departmentId?: string;
}