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
import { SchedulesService } from './schedules.service';
import { CreateScheduleDto } from './dto/create-schedule.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';

@ApiTags('Schedules')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('schedules')
export class SchedulesController {
  constructor(private readonly schedulesService: SchedulesService) {}

  @Post()
  @RequirePermissions('schedule:create')
  @ApiOperation({ summary: 'Create a new schedule' })
  async create(
    @Body() createScheduleDto: CreateScheduleDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.schedulesService.create(createScheduleDto, user);
  }

  @Get()
  @RequirePermissions('schedule:read')
  @ApiOperation({ summary: 'Get all schedules' })
  async findAll(
    @CurrentUser() user: JwtPayload,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.schedulesService.findAll(user.organizationId, page, limit);
  }

  @Get('upcoming')
  @ApiOperation({ summary: 'Get upcoming schedules' })
  async getUpcoming(@CurrentUser() user: JwtPayload) {
    return this.schedulesService.getUpcomingSchedules(user.organizationId);
  }

  @Get(':id')
  @RequirePermissions('schedule:read')
  @ApiOperation({ summary: 'Get schedule by ID' })
  async findOne(@Param('id') id: string) {
    return this.schedulesService.findOne(id);
  }

  @Get(':id/history')
  @ApiOperation({ summary: 'Get schedule execution history' })
  async getHistory(
    @Param('id') id: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.schedulesService.getHistory(id, page, limit);
  }

  @Patch(':id')
  @RequirePermissions('schedule:update')
  @ApiOperation({ summary: 'Update schedule' })
  async update(
    @Param('id') id: string,
    @Body() updateScheduleDto: any,
  ) {
    return this.schedulesService.update(id, updateScheduleDto);
  }

  @Delete(':id')
  @RequirePermissions('schedule:delete')
  @ApiOperation({ summary: 'Delete schedule' })
  async remove(@Param('id') id: string) {
    return this.schedulesService.remove(id);
  }

  @Post(':id/toggle')
  @RequirePermissions('schedule:update')
  @ApiOperation({ summary: 'Toggle schedule active status' })
  async toggleActive(@Param('id') id: string) {
    return this.schedulesService.toggleActive(id);
  }
}