import { z } from 'zod';

// Environment Variables Schema
export const envSchema = z.object({
  // Application
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3001),
  API_PREFIX: z.string().default('api/v1'),
  
  // Database
  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().url().optional(),
  
  // JWT
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default('1d'),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  
  // Email
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASSWORD: z.string().optional(),
  EMAIL_FROM: z.string().email().optional(),
  
  // Frontend
  FRONTEND_URL: z.string().url().default('http://localhost:3000'),
  
  // Files
  UPLOAD_DIR: z.string().default('./uploads'),
  MAX_FILE_SIZE: z.coerce.number().default(10485760), // 10MB
  
  // Rate Limiting
  THROTTLE_TTL: z.coerce.number().default(60),
  THROTTLE_LIMIT: z.coerce.number().default(100),
});

export type EnvConfig = z.infer<typeof envSchema>;

let cachedConfig: EnvConfig | null = null;

export function loadConfig(): EnvConfig {
  if (cachedConfig) return cachedConfig;
  
  const rawConfig = {
    NODE_ENV: process.env.NODE_ENV,
    PORT: process.env.PORT,
    API_PREFIX: process.env.API_PREFIX,
    DATABASE_URL: process.env.DATABASE_URL,
    REDIS_URL: process.env.REDIS_URL,
    JWT_SECRET: process.env.JWT_SECRET,
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN,
    JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
    JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN,
    SMTP_HOST: process.env.SMTP_HOST,
    SMTP_PORT: process.env.SMTP_PORT,
    SMTP_USER: process.env.SMTP_USER,
    SMTP_PASSWORD: process.env.SMTP_PASSWORD,
    EMAIL_FROM: process.env.EMAIL_FROM,
    FRONTEND_URL: process.env.FRONTEND_URL,
    UPLOAD_DIR: process.env.UPLOAD_DIR,
    MAX_FILE_SIZE: process.env.MAX_FILE_SIZE,
    THROTTLE_TTL: process.env.THROTTLE_TTL,
    THROTTLE_LIMIT: process.env.THROTTLE_LIMIT,
  };
  
  const result = envSchema.safeParse(rawConfig);
  
  if (!result.success) {
    console.error('❌ Environment validation failed:', result.error.format());
    process.exit(1);
  }
  
  cachedConfig = result.data;
  return cachedConfig;
}

// Application Constants
export const APP_CONSTANTS = {
  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 20,
    MAX_LIMIT: 100,
  },
  JWT: {
    ALGORITHM: 'HS256',
    TYPE: 'Bearer',
  },
  ROLES: {
    SUPER_ADMIN: 'SUPER_ADMIN',
    ADMIN: 'ADMIN',
    EXECUTIVE: 'EXECUTIVE',
    BUSINESS_ANALYST: 'BUSINESS_ANALYST',
    MANAGER: 'MANAGER',
    DEPARTMENT_HEAD: 'DEPARTMENT_HEAD',
    READ_ONLY: 'READ_ONLY',
  },
  PERMISSIONS: {
    // Users
    USERS_CREATE: 'users:create',
    USERS_READ: 'users:read',
    USERS_UPDATE: 'users:update',
    USERS_DELETE: 'users:delete',
    USERS_MANAGE: 'users:manage',
    
    // Roles
    ROLES_CREATE: 'roles:create',
    ROLES_READ: 'roles:read',
    ROLES_UPDATE: 'roles:update',
    ROLES_DELETE: 'roles:delete',
    
    // Reports
    REPORTS_CREATE: 'reports:create',
    REPORTS_READ: 'reports:read',
    REPORTS_UPDATE: 'reports:update',
    REPORTS_DELETE: 'reports:delete',
    REPORTS_EXPORT: 'reports:export',
    REPORTS_SHARE: 'reports:share',
    
    // Dashboards
    DASHBOARDS_CREATE: 'dashboards:create',
    DASHBOARDS_READ: 'dashboards:read',
    DASHBOARDS_UPDATE: 'dashboards:update',
    DASHBOARDS_DELETE: 'dashboards:delete',
    
    // KPIs
    KPIS_CREATE: 'kpis:create',
    KPIS_READ: 'kpis:read',
    KPIS_UPDATE: 'kpis:update',
    KPIS_DELETE: 'kpis:delete',
    
    // Analytics
    ANALYTICS_CREATE: 'analytics:create',
    ANALYTICS_READ: 'analytics:read',
    
    // Settings
    SETTINGS_READ: 'settings:read',
    SETTINGS_UPDATE: 'settings:update',
    
    // Exports
    EXPORTS_CREATE: 'exports:create',
    EXPORTS_READ: 'exports:read',
    
    // Schedule
    SCHEDULE_CREATE: 'schedule:create',
    SCHEDULE_READ: 'schedule:read',
    SCHEDULE_UPDATE: 'schedule:update',
    SCHEDULE_DELETE: 'schedule:delete',
  },
  USER_STATUS: {
    ACTIVE: 'ACTIVE',
    INACTIVE: 'INACTIVE',
    SUSPENDED: 'SUSPENDED',
    PENDING: 'PENDING',
  },
  REPORT_TYPES: {
    ANALYTICAL: 'ANALYTICAL',
    OPERATIONAL: 'OPERATIONAL',
    EXECUTIVE: 'EXECUTIVE',
    FINANCIAL: 'FINANCIAL',
    SALES: 'SALES',
    MARKETING: 'MARKETING',
    HR: 'HR',
    INVENTORY: 'INVENTORY',
  },
  CHART_TYPES: {
    BAR: 'BAR',
    LINE: 'LINE',
    AREA: 'AREA',
    PIE: 'PIE',
    DONUT: 'DONUT',
    SCATTER: 'SCATTER',
    HEATMAP: 'HEATMAP',
    TREEMAP: 'TREEMAP',
    GAUGE: 'GAUGE',
    RADAR: 'RADAR',
    BUBBLE: 'BUBBLE',
    FUNNEL: 'FUNNEL',
    WATERFALL: 'WATERFALL',
  },
};