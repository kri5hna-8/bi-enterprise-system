import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Res,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { Response } from 'express';
import { ExportsService } from './exports.service';
import { CreateExportDto } from './dto/create-export.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';

@ApiTags('Exports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('exports')
export class ExportsController {
  constructor(private readonly exportsService: ExportsService) {}

  @Post()
  @RequirePermissions('exports:create')
  @ApiOperation({ summary: 'Create a new export' })
  async create(
    @Body() createExportDto: CreateExportDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.exportsService.create(createExportDto, user);
  }

  @Get()
  @ApiOperation({ summary: 'Get all exports' })
  async findAll(
    @CurrentUser() user: JwtPayload,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.exportsService.findAll(user.organizationId, page, limit);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get export by ID' })
  async findOne(@Param('id') id: string) {
    return this.exportsService.findOne(id);
  }

  @Get(':id/status')
  @ApiOperation({ summary: 'Get export status' })
  async getStatus(@Param('id') id: string) {
    return this.exportsService.getStatus(id);
  }

  @Get(':id/download')
  @ApiOperation({ summary: 'Download export file' })
  async download(@Param('id') id: string, @Res() res: Response) {
    const exportRecord = await this.exportsService.download(id);
    // In production, this would stream the actual file
    res.json({
      message: 'File download initiated',
      fileUrl: exportRecord.fileUrl,
    });
  }
}