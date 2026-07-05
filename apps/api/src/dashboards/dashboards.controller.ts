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
  Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { DashboardsService } from './dashboards.service';
import { CreateDashboardDto } from './dto/create-dashboard.dto';
import { UpdateDashboardDto } from './dto/update-dashboard.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';
import { Request } from 'express';

@ApiTags('Dashboards')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('dashboards')
export class DashboardsController {
  constructor(private readonly dashboardsService: DashboardsService) {}

  @Post()
  @RequirePermissions('dashboards:create')
  @ApiOperation({ summary: 'Create a new dashboard' })
  async create(
    @Body() createDashboardDto: CreateDashboardDto,
    @CurrentUser() user: JwtPayload,
    @Req() req: Request,
  ) {
    const ipAddress = req.ip || req.socket.remoteAddress;
    return this.dashboardsService.create(createDashboardDto, user, ipAddress);
  }

  @Get()
  @ApiOperation({ summary: 'Get all dashboards' })
  async findAll(
    @CurrentUser() user: JwtPayload,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.dashboardsService.findAll(user.organizationId, page, limit);
  }

  @Get('default')
  @ApiOperation({ summary: 'Get default dashboard' })
  async getDefault(@CurrentUser() user: JwtPayload) {
    return this.dashboardsService.getDefault(user.organizationId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get dashboard by ID' })
  async findOne(@Param('id') id: string) {
    return this.dashboardsService.findOne(id);
  }

  @Patch(':id')
  @RequirePermissions('dashboards:update')
  @ApiOperation({ summary: 'Update dashboard' })
  async update(
    @Param('id') id: string,
    @Body() updateDashboardDto: UpdateDashboardDto,
    @CurrentUser() user: JwtPayload,
    @Req() req: Request,
  ) {
    const ipAddress = req.ip || req.socket.remoteAddress;
    return this.dashboardsService.update(id, updateDashboardDto, user, ipAddress);
  }

  @Delete(':id')
  @RequirePermissions('dashboards:delete')
  @ApiOperation({ summary: 'Delete dashboard' })
  async remove(
    @Param('id') id: string,
    @CurrentUser() user: JwtPayload,
    @Req() req: Request,
  ) {
    const ipAddress = req.ip || req.socket.remoteAddress;
    return this.dashboardsService.remove(id, user, ipAddress);
  }

  @Post(':id/widgets')
  @RequirePermissions('dashboards:update')
  @ApiOperation({ summary: 'Add widget to dashboard' })
  async addWidget(
    @Param('id') id: string,
    @Body() widgetDto: any,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.dashboardsService.addWidget(id, widgetDto, user);
  }

  @Patch('widgets/:widgetId')
  @RequirePermissions('dashboards:update')
  @ApiOperation({ summary: 'Update widget' })
  async updateWidget(
    @Param('widgetId') widgetId: string,
    @Body() widgetDto: any,
  ) {
    return this.dashboardsService.updateWidget(widgetId, widgetDto);
  }

  @Delete('widgets/:widgetId')
  @RequirePermissions('dashboards:update')
  @ApiOperation({ summary: 'Remove widget' })
  async removeWidget(
    @Param('widgetId') widgetId: string,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.dashboardsService.removeWidget(widgetId, user);
  }

  @Get('widgets/:widgetId')
  @ApiOperation({ summary: 'Get widget by ID' })
  async getWidget(@Param('widgetId') widgetId: string) {
    return this.dashboardsService.getWidget(widgetId);
  }
}