import { IsString, IsOptional, IsEnum, IsBoolean, IsNumber, IsArray } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { RoleType } from '@prisma/client';

export class CreateRoleDto {
  @ApiProperty({ enum: RoleType })
  @IsEnum(RoleType)
  name: RoleType;

  @ApiProperty({ example: 'Business Analyst' })
  @IsString()
  displayName: string;

  @ApiPropertyOptional({ example: 'Can create and view reports' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ example: false })
  @IsBoolean()
  @IsOptional()
  isSystem?: boolean;

  @ApiPropertyOptional({ example: 100 })
  @IsNumber()
  @IsOptional()
  priority?: number;
}