import { IsString, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class CloneReportDto {
  @ApiPropertyOptional({ example: 'Cloned Report Title' })
  @IsString()
  @IsOptional()
  title?: string;
}