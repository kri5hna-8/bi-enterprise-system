import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePermissionDto {
  @ApiProperty({ example: 'reports:create' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'reports' })
  @IsString()
  resource: string;

  @ApiProperty({ example: 'create' })
  @IsString()
  action: string;

  @ApiPropertyOptional({ example: 'Can create new reports' })
  @IsString()
  description?: string;
}