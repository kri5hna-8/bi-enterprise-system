import { IsString, IsEnum, IsArray, IsUUID, IsOptional, ValidateNested } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ScheduleFrequency, ReportFormat } from '@prisma/client';
import { Type } from 'class-transformer';

export class CreateScheduleDto {
  @ApiProperty({ example: 'Weekly Sales Report' })
  @IsString()
  name: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ enum: ScheduleFrequency })
  @IsEnum(ScheduleFrequency)
  frequency: ScheduleFrequency;

  @ApiProperty({ example: '09:00' })
  @IsString()
  time: string;

  @ApiPropertyOptional({ example: 'UTC' })
  @IsString()
  @IsOptional()
  timezone?: string;

  @ApiProperty({ type: [String], example: ['manager@company.com', 'ceo@company.com'] })
  @IsArray()
  recipients: string[];

  @ApiProperty({ enum: ReportFormat })
  @IsEnum(ReportFormat)
  format: ReportFormat;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  reportId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  filters?: Record<string, any>;

  @ApiPropertyOptional()
  @IsOptional()
  parameters?: Record<string, any>;
}