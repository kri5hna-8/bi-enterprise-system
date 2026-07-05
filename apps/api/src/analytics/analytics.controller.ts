import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';

@ApiTags('Analytics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('sales')
  @ApiOperation({ summary: 'Get sales analytics' })
  @ApiQuery({ name: 'period', required: false, example: '12months' })
  async getSalesAnalytics(
    @CurrentUser() user: JwtPayload,
    @Query('period') period?: string,
    @Query('departmentId') departmentId?: string,
  ) {
    return this.analyticsService.getSalesAnalytics(user.organizationId, { period, departmentId });
  }

  @Get('revenue-by-region')
  @ApiOperation({ summary: 'Get revenue by region' })
  async getRevenueByRegion(@CurrentUser() user: JwtPayload) {
    return this.analyticsService.getRevenueByRegion(user.organizationId);
  }

  @Get('top-products')
  @ApiOperation({ summary: 'Get top products' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getTopProducts(
    @CurrentUser() user: JwtPayload,
    @Query('limit') limit?: number,
  ) {
    return this.analyticsService.getTopProducts(user.organizationId, limit);
  }

  @Get('customers')
  @ApiOperation({ summary: 'Get customer analytics' })
  async getCustomerAnalytics(@CurrentUser() user: JwtPayload) {
    return this.analyticsService.getCustomerAnalytics(user.organizationId);
  }

  @Get('trend')
  @ApiOperation({ summary: 'Get trend analysis' })
  @ApiQuery({ name: 'metric', required: false, example: 'revenue' })
  @ApiQuery({ name: 'periods', required: false, type: Number })
  async getTrendAnalysis(
    @CurrentUser() user: JwtPayload,
    @Query('metric') metric?: string,
    @Query('periods') periods?: number,
  ) {
    return this.analyticsService.getTrendAnalysis(user.organizationId, metric || 'revenue', periods || 12);
  }

  @Get('comparison')
  @ApiOperation({ summary: 'Get comparison data' })
  @ApiQuery({ name: 'dimension', required: false, example: 'region' })
  async getComparison(
    @CurrentUser() user: JwtPayload,
    @Query('dimension') dimension?: string,
  ) {
    return this.analyticsService.getComparisonData(user.organizationId, dimension || 'region');
  }

  @Get('departments')
  @ApiOperation({ summary: 'Get department performance' })
  async getDepartmentPerformance(@CurrentUser() user: JwtPayload) {
    return this.analyticsService.getDepartmentPerformance(user.organizationId);
  }
}