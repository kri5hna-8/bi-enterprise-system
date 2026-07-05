# Enterprise Reporting & Business Intelligence System

A comprehensive, production-ready Enterprise BI system built with modern technologies including Next.js 15, NestJS, PostgreSQL, and React.

## 🎯 Features

### Authentication & Authorization
- JWT-based authentication with refresh tokens
- Role-Based Access Control (RBAC)
- Multiple user roles: Admin, Executive, Business Analyst, Manager, Department Head, Read Only

### Dashboard
- Executive summary with real-time metrics
- Revenue, profit, and expense tracking
- Customer growth and retention metrics
- Customizable widgets and layouts

### Reporting
- Create, edit, and manage reports
- Multiple report types (Analytical, Operational, Executive, Financial, etc.)
- Report templates and cloning
- Export to PDF, Excel, and CSV

### Analytics
- Trend analysis
- Comparative analysis
- Department performance tracking
- Sales analytics and forecasting

### KPI Monitoring
- Custom KPIs with targets and thresholds
- Real-time KPI status tracking
- Visual KPI dashboards
- Historical data analysis

### Data Visualization
- Bar, Line, Area, Pie, Donut charts
- Scatter plots, Heatmaps, Treemaps
- Gauge charts and Radar charts
- Interactive data exploration

### Export & Scheduling
- Scheduled report generation
- Email delivery of reports
- Multiple export formats
- Export history tracking

## 🛠 Technology Stack

### Frontend
- **Framework:** Next.js 15 with React 19
- **Language:** TypeScript
- **Styling:** TailwindCSS with ShadCN UI
- **State Management:** Zustand
- **Data Fetching:** TanStack Query
- **Tables:** TanStack Table
- **Charts:** Recharts
- **Animations:** Framer Motion

### Backend
- **Framework:** NestJS
- **Language:** TypeScript
- **API:** REST with Swagger documentation
- **ORM:** Prisma
- **Authentication:** Passport.js with JWT
- **Validation:** class-validator with Zod

### Database & Infrastructure
- **Database:** PostgreSQL
- **Caching:** Redis
- **Containerization:** Docker & Docker Compose
- **Reverse Proxy:** Nginx

## 📁 Project Structure

```
bi-enterprise-system/
├── apps/
│   ├── api/                 # NestJS backend
│   │   ├── src/
│   │   │   ├── auth/        # Authentication module
│   │   │   ├── users/       # User management
│   │   │   ├── roles/       # Role management
│   │   │   ├── reports/     # Report management
│   │   │   ├── dashboards/  # Dashboard management
│   │   │   ├── kpis/        # KPI management
│   │   │   ├── analytics/   # Analytics engine
│   │   │   ├── exports/     # Export functionality
│   │   │   └── ...
│   │   └── prisma/          # Database schema
│   │
│   └── web/                 # Next.js frontend
│       ├── src/
│       │   ├── app/         # App router pages
│       │   ├── components/  # React components
│       │   └── lib/         # Utilities
│       └── ...
│
├── packages/
│   ├── config/              # Shared configuration
│   └── database/            # Database utilities & seed
│       └── prisma/          # Prisma schema
│
├── docker/                  # Docker configurations
├── docs/                    # Documentation
└── scripts/                 # Utility scripts
```

## 🚀 Getting Started

### Prerequisites
- Node.js 20+
- PostgreSQL 15+
- Redis 7+
- Docker & Docker Compose (optional)

### Quick Start with Docker

```bash
# Clone the repository
git clone <repository-url>
cd bi-enterprise-system

# Copy environment files
cp apps/api/.env.example apps/api/.env
cp packages/database/.env.example packages/database/.env

# Start all services
docker-compose up -d
```

### Manual Installation

```bash
# Install dependencies
npm install

# Generate Prisma client
npm run db:generate

# Run database migrations
npm run db:migrate

# Seed database with sample data
npm run db:seed

# Start development servers
npm run dev
```

### Environment Variables

#### API (.env)
```env
DATABASE_URL="postgresql://user:password@localhost:5432/bi_enterprise"
REDIS_URL="redis://localhost:6379"
JWT_SECRET="your-secret-key-min-32-characters"
JWT_REFRESH_SECRET="your-refresh-secret-key"
FRONTEND_URL="http://localhost:3000"
```

#### Web (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## 📖 API Documentation

Once the API server is running, access Swagger documentation at:
```
http://localhost:3001/docs
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run API tests
npm run test --workspace=apps/api

# Run web tests
npm run test --workspace=apps/web
```

## 📦 Building for Production

```bash
# Build all workspaces
npm run build

# Build with Docker
docker-compose -f docker-compose.prod.yml build
```

## 🗃️ Database Schema

The system uses a fully normalized relational database with the following core entities:

- **Users** - User accounts with roles and organization association
- **Roles** - User roles with permissions
- **Departments** - Organizational structure
- **Organizations** - Multi-tenant support
- **Reports** - Report definitions and content
- **Dashboards** - Dashboard layouts with widgets
- **KPIs** - Key Performance Indicators
- **Analytics** - Analytics queries and results
- **Sales** - Sales transaction data
- **Customers** - Customer information
- **Products** - Product catalog

## 🔒 Security Features

- JWT token authentication with refresh tokens
- Password hashing with bcrypt
- Role and permission-based access control
- Rate limiting on API endpoints
- Input validation and sanitization
- SQL injection protection
- XSS protection
- CORS configuration
- Helmet security headers

## 📈 Performance Optimizations

- Redis caching for frequently accessed data
- Database query optimization with indexes
- Pagination for large datasets
- Lazy loading of components
- Image optimization
- Code splitting

## 🎨 Accessibility

- WCAG AA compliant
- Keyboard navigation support
- Screen reader compatible
- ARIA labels and roles
- Focus indicators

## 📄 License

This project is licensed under the MIT License.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📞 Support

For support, please open an issue in the repository or contact the development team.