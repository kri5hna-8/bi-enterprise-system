import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { ScheduleModule } from '@nestjs/schedule';
import { loadConfig } from '@bi/config';
import { PrismaModule } from './common/prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { RolesModule } from './roles/roles.module';
import { PermissionsModule } from './permissions/permissions.module';
import { ReportsModule } from './reports/reports.module';
import { DashboardsModule } from './dashboards/dashboards.module';
import { KpisModule } from './kpis/kpis.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { ExportsModule } from './exports/exports.module';
import { SchedulesModule } from './schedules/schedules.module';
import { NotificationsModule } from './notifications/notifications.module';
import { DepartmentsModule } from './departments/departments.module';
import { OrganizationsModule } from './organizations/organizations.module';
import { DataSourcesModule } from './data-sources/data-sources.module';
import { CustomersModule } from './customers/customers.module';
import { ProductsModule } from './products/products.module';
import { SalesModule } from './sales/sales.module';
import { ActivityLogsModule } from './activity-logs/activity-logs.module';
import { AuditLogsModule } from './audit-logs/audit-logs.module';

const config = loadConfig();

@Module({
  imports: [
    // Config
    ConfigModule.forRoot({
      isGlobal: true,
      load: [() => config],
    }),
    
    // Rate Limiting
    ThrottlerModule.forRoot([{
      ttl: config.THROTTLE_TTL * 1000,
      limit: config.THROTTLE_LIMIT,
    }]),
    
    // Scheduling
    ScheduleModule.forRoot(),
    
    // Prisma
    PrismaModule,
    
    // Feature Modules
    AuthModule,
    UsersModule,
    RolesModule,
    PermissionsModule,
    ReportsModule,
    DashboardsModule,
    KpisModule,
    AnalyticsModule,
    ExportsModule,
    SchedulesModule,
    NotificationsModule,
    DepartmentsModule,
    OrganizationsModule,
    DataSourcesModule,
    CustomersModule,
    ProductsModule,
    SalesModule,
    ActivityLogsModule,
    AuditLogsModule,
  ],
})
export class AppModule {}