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
import { SalesService } from './sales.service';
import { CreateSaleDto } from './dto/create-sale.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';

@ApiTags('Sales')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('sales')
export class SalesController {
  constructor(private readonly salesService: SalesService) {}

  @Post()
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiOperation({ summary: 'Create a new sale' })
  async create(
    @Body() createSaleDto: CreateSaleDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.salesService.create({ ...createSaleDto, organizationId: user.organizationId });
  }

  @Get()
  @ApiOperation({ summary: 'Get all sales' })
  async findAll(
    @CurrentUser() user: JwtPayload,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
    @Query('region') region?: string,
    @Query('country') country?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('employeeId') employeeId?: string,
  ) {
    return this.salesService.findAll(user.organizationId, page, limit, {
      search,
      region,
      country,
      startDate,
      endDate,
      employeeId,
    });
  }

  @Get('summary')
  @ApiOperation({ summary: 'Get sales summary' })
  async getSummary(@CurrentUser() user: JwtPayload) {
    return this.salesService.getSummary(user.organizationId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get sale by ID' })
  async findOne(@Param('id') id: string) {
    return this.salesService.findOne(id);
  }

  @Patch(':id')
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiOperation({ summary: 'Update sale' })
  async update(
    @Param('id') id: string,
    @Body() updateSaleDto: any,
  ) {
    return this.salesService.update(id, updateSaleDto);
  }

  @Delete(':id')
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiOperation({ summary: 'Delete sale' })
  async remove(@Param('id') id: string) {
    return this.salesService.remove(id);
  }
}