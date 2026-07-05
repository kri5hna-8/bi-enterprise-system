import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { DataSourcesService } from './data-sources.service';
import { CreateDataSourceDto } from './dto/create-data-source.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';

@ApiTags('Data Sources')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('data-sources')
export class DataSourcesController {
  constructor(private readonly dataSourcesService: DataSourcesService) {}

  @Post()
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiOperation({ summary: 'Create a new data source' })
  async create(
    @Body() createDataSourceDto: CreateDataSourceDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.dataSourcesService.create(createDataSourceDto, user);
  }

  @Get()
  @ApiOperation({ summary: 'Get all data sources' })
  async findAll(
    @CurrentUser() user: JwtPayload,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
  ) {
    return this.dataSourcesService.findAll(user.organizationId, page, limit, search);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get data source by ID' })
  async findOne(@Param('id') id: string) {
    return this.dataSourcesService.findOne(id);
  }

  @Post(':id/test')
  @ApiOperation({ summary: 'Test data source connection' })
  async testConnection(@Param('id') id: string) {
    return this.dataSourcesService.testConnection(id);
  }

  @Patch(':id')
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiOperation({ summary: 'Update data source' })
  async update(
    @Param('id') id: string,
    @Body() updateDataSourceDto: any,
  ) {
    return this.dataSourcesService.update(id, updateDataSourceDto);
  }

  @Delete(':id')
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiOperation({ summary: 'Delete data source' })
  async remove(@Param('id') id: string) {
    return this.dataSourcesService.remove(id);
  }
}