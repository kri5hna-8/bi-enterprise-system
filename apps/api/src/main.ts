import { NestFactory } from '@nestjs/core';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
import * as compression from 'compression';
import { AppModule } from './app.module';
import { loadConfig } from '@bi/config';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { PrismaClientExceptionFilter } from './common/filters/prisma-client-exception.filter';

async function bootstrap() {
  const config = loadConfig();
  
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug', 'verbose'],
  });

  // Security
  app.use(helmet());
  app.use(compression());
  
  // CORS
  app.enableCors({
    origin: config.FRONTEND_URL,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: true,
  });

  // Versioning
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  // Global prefix
  app.setGlobalPrefix(config.API_PREFIX);

  // Validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Exception Filters
  app.useGlobalFilters(
    new HttpExceptionFilter(),
    new PrismaClientExceptionFilter(),
  );

  // Interceptors
  app.useGlobalInterceptors(
    new LoggingInterceptor(),
    new TransformInterceptor(),
  );

  // Swagger Documentation
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Enterprise BI System API')
    .setDescription('Enterprise Reporting & Business Intelligence System API Documentation')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('Authentication', 'User authentication endpoints')
    .addTag('Users', 'User management endpoints')
    .addTag('Roles', 'Role management endpoints')
    .addTag('Reports', 'Report management endpoints')
    .addTag('Dashboards', 'Dashboard management endpoints')
    .addTag('KPIs', 'KPI management endpoints')
    .addTag('Analytics', 'Analytics endpoints')
    .addTag('Exports', 'Data export endpoints')
    .addTag('Schedules', 'Scheduled report endpoints')
    .addTag('Departments', 'Department management endpoints')
    .addTag('Organizations', 'Organization management endpoints')
    .addTag('Data Sources', 'Data source management endpoints')
    .addTag('Notifications', 'Notification endpoints')
    .addTag('Activity Logs', 'Activity log endpoints')
    .addTag('Sales', 'Sales data endpoints')
    .addTag('Customers', 'Customer data endpoints')
    .addTag('Products', 'Product data endpoints')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      docExpansion: 'none',
      filter: true,
      showRequestDuration: true,
    },
  });

  await app.listen(config.PORT);
  
  console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║   🚀 Enterprise BI System API Server                       ║
║                                                            ║
║   Environment: ${config.NODE_ENV.padEnd(38)}║
║   Port: ${config.PORT.toString().padEnd(45)}║
║   API Prefix: ${config.API_PREFIX.padEnd(38)}║
║   Swagger: http://localhost:${config.PORT}/docs            ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
  `);
}

bootstrap();