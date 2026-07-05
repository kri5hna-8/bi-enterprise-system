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
import { ReportsService } from './reports.service';
import { CreateReportDto } from './dto/create-report.dto';
import { UpdateReportDto } from './dto/update-report.dto';
import { CloneReportDto } from './dto/clone-report.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';
import { Request } from 'express';

@ApiTags('Reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Post()
  @RequirePermissions('reports:create')
  @ApiOperation({ summary: 'Create a new report' })
  @ApiResponse({ status: 201, description: 'Report created successfully' })
  async create(
    @Body() createReportDto: CreateReportDto,
    @CurrentUser() user: JwtPayload,
    @Req() req: Request,
  ) {
    const ipAddress = req.ip || req.socket.remoteAddress;
    return this.reportsService.create(createReportDto, user, ipAddress);
  }

  @Get()
  @RequirePermissions('reports:read')
  @ApiOperation({ summary: 'Get all reports' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'type', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, type: String })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'departmentId', required: false, type: String })
  async findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('type') type?: string,
    @Query('status') status?: string,
    @Query('search') search?: string,
    @Query('departmentId') departmentId?: string,
    @CurrentUser() user?: JwtPayload,
  ) {
    return this.reportsService.findAll({
      page,
      limit,
      type,
      status,
      search,
      departmentId,
      organizationId: user?.organizationId,
    });
  }

  @Get('my-reports')
  @ApiOperation({ summary: 'Get reports created by current user' })
  async getMyReports(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @CurrentUser('sub') userId?: string,
  ) {
    return this.reportsService.findAll({
      page,
      limit,
      createdById: userId,
    });
  }

  @Get('templates')
  @ApiOperation({ summary: 'Get report templates' })
  async getTemplates(@CurrentUser() user: JwtPayload) {
    return this.reportsService.getTemplates(user.organizationId);
  }

  @Get(':id')
  @RequirePermissions('reports:read')
  @ApiOperation({ summary: 'Get report by ID' })
  @ApiResponse({ status: 200, description: 'Report details' })
  @ApiResponse({ status: 404, description: 'Report not found' })
  async findOne(@Param('id') id: string) {
    return this.reportsService.findOne(id);
  }

  @Patch(':id')
  @RequirePermissions('reports:update')
  @ApiOperation({ summary: 'Update report' })
  async update(
    @Param('id') id: string,
    @Body() updateReportDto: UpdateReportDto,
    @CurrentUser() user: JwtPayload,
    @Req() req: Request,
  ) {
    const ipAddress = req.ip || req.socket.remoteAddress;
    return this.reportsService.update(id, updateReportDto, user, ipAddress);
  }

  @Delete(':id')
  @RequirePermissions('reports:delete')
  @ApiOperation({ summary: 'Delete report' })
  async remove(
    @Param('id') id: string,
    @CurrentUser() user: JwtPayload,
    @Req() req: Request,
  ) {
    const ipAddress = req.ip || req.socket.remoteAddress;
    return this.reportsService.remove(id, user, ipAddress);
  }

  @Post('clone/:id')
  @RequirePermissions('reports:create')
  @ApiOperation({ summary: 'Clone a report' })
  async clone(
    @Param('id') id: string,
    @Body() cloneReportDto: CloneReportDto,
    @CurrentUser() user: JwtPayload,
    @Req() req: Request,
  ) {
    const ipAddress = req.ip || req.socket.remoteAddress;
    return this.reportsService.clone(id, cloneReportDto, user, ipAddress);
  }

  @Post(':id/publish')
  @RequirePermissions('reports:update')
  @ApiOperation({ summary: 'Publish a report' })
  async publish(
    @Param('id') id: string,
    @CurrentUser() user: JwtPayload,
    @Req() req: Request,
  ) {
    const ipAddress = req.ip || req.socket.remoteAddress;
    return this.reportsService.publish(id, user, ipAddress);
  }

  @Post(':id/archive')
  @RequirePermissions('reports:update')
  @ApiOperation({ summary: 'Archive a report' })
  async archive(
    @Param('id') id: string,
    @CurrentUser() user: JwtPayload,
    @Req() req: Request,
  ) {
    const ipAddress = req.ip || req.socket.remoteAddress;
    return this.reportsService.archive(id, user, ipAddress);
  }

  @Get(':id/bookmark')
  @ApiOperation({ summary: 'Bookmark a report' })
  async bookmark(
    @Param('id') id: string,
    @CurrentUser('sub') userId: string,
  ) {
    return this.reportsService.bookmark(id, userId);
  }

  @Delete(':id/bookmark')
  @ApiOperation({ summary: 'Remove bookmark from report' })
  async removeBookmark(
    @Param('id') id: string,
    @CurrentUser('sub') userId: string,
  ) {
    return this.reportsService.removeBookmark(id, userId);
  }

  @Get('bookmarks')
  @ApiOperation({ summary: 'Get bookmarked reports' })
  async getBookmarks(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @CurrentUser('sub') userId?: string,
  ) {
    return this.reportsService.getBookmarks(userId!, { page, limit });
  }
}