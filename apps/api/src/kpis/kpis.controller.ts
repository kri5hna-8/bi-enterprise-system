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
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { KpisService } from './kpis.service';
import { CreateKpiDto } from './dto/create-kpi.dto';
import { UpdateKpiDto } from './dto/update-kpi.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';

@ApiTags('KPIs')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('kpis')
export class KpisController {
  constructor(private readonly kpisService: KpisService) {}

  @Post()
  @RequirePermissions('kpis:create')
  @ApiOperation({ summary: 'Create a new KPI' })
  async create(
    @Body() createKpiDto: CreateKpiDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.kpisService.create(createKpiDto, user);
  }

  @Get()
  @RequirePermissions('kpis:read')
  @ApiOperation({ summary: 'Get all KPIs' })
  async findAll(
    @CurrentUser() user: JwtPayload,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
    @Query('departmentId') departmentId?: string,
    @Query('isActive') isActive?: boolean,
  ) {
    return this.kpisService.findAll(user.organizationId, {
      page,
      limit,
      search,
      departmentId,
      isActive,
    });
  }

  @Get('summary')
  @ApiOperation({ summary: 'Get KPI summary' })
  async getSummary(@CurrentUser() user: JwtPayload) {
    return this.kpisService.getSummary(user.organizationId);
  }

  @Get(':id')
  @RequirePermissions('kpis:read')
  @ApiOperation({ summary: 'Get KPI by ID' })
  async findOne(@Param('id') id: string) {
    return this.kpisService.findOne(id);
  }

  @Get(':id/status')
  @ApiOperation({ summary: 'Get KPI status' })
  async getStatus(@Param('id') id: string) {
    return this.kpisService.getKpiStatus(id);
  }

  @Get(':id/values')
  @ApiOperation({ summary: 'Get KPI values' })
  async getValues(
    @Param('id') id: string,
    @Query('limit') limit?: number,
  ) {
    return this.kpisService.getValues(id, limit);
  }

  @Post(':id/values')
  @RequirePermissions('kpis:update')
  @ApiOperation({ summary: 'Add KPI value' })
  async addValue(
    @Param('id') id: string,
    @Body() valueDto: { value: number; period: string; periodStart: string; periodEnd: string },
  ) {
    return this.kpisService.addValue(id, {
      ...valueDto,
      periodStart: new Date(valueDto.periodStart),
      periodEnd: new Date(valueDto.periodEnd),
    });
  }

  @Patch(':id')
  @RequirePermissions('kpis:update')
  @ApiOperation({ summary: 'Update KPI' })
  async update(
    @Param('id') id: string,
    @Body() updateKpiDto: UpdateKpiDto,
  ) {
    return this.kpisService.update(id, updateKpiDto);
  }

  @Delete(':id')
  @RequirePermissions('kpis:delete')
  @ApiOperation({ summary: 'Delete KPI' })
  async remove(@Param('id') id: string) {
    return this.kpisService.remove(id);
  }
}