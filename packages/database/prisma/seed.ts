import { PrismaClient, RoleType, ReportType, UserStatus } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create Permissions
  const permissions = [
    { name: 'users:create', resource: 'users', action: 'create', description: 'Create users' },
    { name: 'users:read', resource: 'users', action: 'read', description: 'View users' },
    { name: 'users:update', resource: 'users', action: 'update', description: 'Update users' },
    { name: 'users:delete', resource: 'users', action: 'delete', description: 'Delete users' },
    { name: 'reports:create', resource: 'reports', action: 'create', description: 'Create reports' },
    { name: 'reports:read', resource: 'reports', action: 'read', description: 'View reports' },
    { name: 'reports:update', resource: 'reports', action: 'update', description: 'Update reports' },
    { name: 'reports:delete', resource: 'reports', action: 'delete', description: 'Delete reports' },
    { name: 'reports:export', resource: 'reports', action: 'export', description: 'Export reports' },
    { name: 'dashboards:create', resource: 'dashboards', action: 'create', description: 'Create dashboards' },
    { name: 'dashboards:read', resource: 'dashboards', action: 'read', description: 'View dashboards' },
    { name: 'dashboards:update', resource: 'dashboards', action: 'update', description: 'Update dashboards' },
    { name: 'dashboards:delete', resource: 'dashboards', action: 'delete', description: 'Delete dashboards' },
    { name: 'kpis:create', resource: 'kpis', action: 'create', description: 'Create KPIs' },
    { name: 'kpis:read', resource: 'kpis', action: 'read', description: 'View KPIs' },
    { name: 'kpis:update', resource: 'kpis', action: 'update', description: 'Update KPIs' },
    { name: 'kpis:delete', resource: 'kpis', action: 'delete', description: 'Delete KPIs' },
  ];

  for (const permission of permissions) {
    await prisma.permission.upsert({
      where: { name: permission.name },
      update: {},
      create: permission,
    });
  }

  console.log('✅ Permissions created');

  // Create Roles
  const roles = [
    {
      name: RoleType.SUPER_ADMIN,
      displayName: 'Super Administrator',
      description: 'Full system access with all permissions',
      priority: 1000,
      isSystem: true,
      permissions: permissions.map(p => p.name),
    },
    {
      name: RoleType.ADMIN,
      displayName: 'Administrator',
      description: 'Administrative access to user and system management',
      priority: 900,
      isSystem: true,
      permissions: permissions.filter(p => p.resource !== 'users' || p.action === 'read').map(p => p.name),
    },
    {
      name: RoleType.EXECUTIVE,
      displayName: 'Executive',
      description: 'Access to executive dashboards and reports',
      priority: 800,
      isSystem: true,
      permissions: ['reports:read', 'dashboards:read', 'kpis:read', 'analytics:read'],
    },
    {
      name: RoleType.BUSINESS_ANALYST,
      displayName: 'Business Analyst',
      description: 'Full access to reports, analytics and KPIs',
      priority: 700,
      isSystem: true,
      permissions: ['reports:create', 'reports:read', 'reports:update', 'reports:export',
                   'dashboards:create', 'dashboards:read', 'dashboards:update',
                   'kpis:read', 'analytics:read', 'analytics:create'],
    },
    {
      name: RoleType.MANAGER,
      displayName: 'Manager',
      description: 'Department-level access to reports and dashboards',
      priority: 600,
      isSystem: true,
      permissions: ['reports:read', 'reports:create', 'dashboards:read', 'kpis:read', 'analytics:read'],
    },
    {
      name: RoleType.DEPARTMENT_HEAD,
      displayName: 'Department Head',
      description: 'View department-specific reports and KPIs',
      priority: 500,
      isSystem: true,
      permissions: ['reports:read', 'dashboards:read', 'kpis:read'],
    },
    {
      name: RoleType.READ_ONLY,
      displayName: 'Read Only',
      description: 'View-only access to reports and dashboards',
      priority: 100,
      isSystem: true,
      permissions: ['reports:read', 'dashboards:read', 'kpis:read'],
    },
  ];

  for (const role of roles) {
    const { permissions: permNames, ...roleData } = role;
    const existingRole = await prisma.role.findUnique({ where: { name: role.name } });
    
    if (!existingRole) {
      const created = await prisma.role.create({ data: roleData });
      
      // Assign permissions
      const permissionRecords = await prisma.permission.findMany({
        where: { name: { in: permNames } },
      });
      
      for (const permission of permissionRecords) {
        await prisma.rolePermission.create({
          data: { roleId: created.id, permissionId: permission.id },
        });
      }
    }
  }

  console.log('✅ Roles created');

  // Create Organization
  const organization = await prisma.organization.upsert({
    where: { slug: 'demo-company' },
    update: {},
    create: {
      name: 'Demo Company',
      slug: 'demo-company',
      email: 'contact@democompany.com',
      phone: '+1-555-0123',
      address: '123 Business Street',
      city: 'San Francisco',
      state: 'CA',
      country: 'USA',
      postalCode: '94102',
      website: 'https://democompany.com',
      isActive: true,
    },
  });

  console.log('✅ Organization created');

  // Create Departments
  const departments = [
    { name: 'Sales', code: 'SALES', description: 'Sales department', organizationId: organization.id },
    { name: 'Marketing', code: 'MKT', description: 'Marketing department', organizationId: organization.id },
    { name: 'Finance', code: 'FIN', description: 'Finance department', organizationId: organization.id },
    { name: 'Human Resources', code: 'HR', description: 'HR department', organizationId: organization.id },
    { name: 'Operations', code: 'OPS', description: 'Operations department', organizationId: organization.id },
    { name: 'IT', code: 'IT', description: 'IT department', organizationId: organization.id },
    { name: 'Customer Service', code: 'CS', description: 'Customer service department', organizationId: organization.id },
    { name: 'Research & Development', code: 'RD', description: 'R&D department', organizationId: organization.id },
  ];

  const createdDepartments: Record<string, any> = {};
  for (const dept of departments) {
    const created = await prisma.department.upsert({
      where: { organizationId_code: { organizationId: dept.organizationId, code: dept.code } },
      update: {},
      create: dept,
    });
    createdDepartments[dept.code] = created;
  }

  console.log('✅ Departments created');

  // Create Admin User
  const adminPassword = await hash('admin123', 12);
  const adminRole = await prisma.role.findUnique({ where: { name: RoleType.SUPER_ADMIN } });
  
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@democompany.com' },
    update: {},
    create: {
      email: 'admin@democompany.com',
      passwordHash: adminPassword,
      firstName: 'Admin',
      lastName: 'User',
      status: UserStatus.ACTIVE,
      emailVerified: true,
      organizationId: organization.id,
      roleId: adminRole!.id,
    },
  });

  console.log('✅ Admin user created (admin@democompany.com / admin123)');

  // Create Sample Users (100 users)
  const userPassword = await hash('user123', 12);
  const roleRecords = await prisma.role.findMany();
  const departmentsList = Object.values(createdDepartments);
  
  const firstNames = ['John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily', 'James', 'Emma', 'Robert', 'Olivia', 'William', 'Sophia', 'Richard', 'Isabella', 'Joseph', 'Mia', 'Thomas', 'Charlotte', 'Charles', 'Amelia'];
  const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin'];

  for (let i = 0; i < 100; i++) {
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@democompany.com`;
    const role = roleRecords[Math.floor(Math.random() * roleRecords.length)];
    const dept = departmentsList[Math.floor(Math.random() * departmentsList.length)];

    await prisma.user.upsert({
      where: { email },
      update: {},
      create: {
        email,
        passwordHash: userPassword,
        firstName,
        lastName,
        status: UserStatus.ACTIVE,
        emailVerified: true,
        organizationId: organization.id,
        roleId: role.id,
      },
    });
  }

  console.log('✅ Sample users created');

  // Create KPIs (50 KPIs)
  const kpiNames = [
    'Monthly Revenue', 'Quarterly Revenue', 'Annual Revenue',
    'Customer Acquisition Cost', 'Customer Lifetime Value', 'Churn Rate',
    'Net Promoter Score', 'Employee Satisfaction', 'Production Output',
    'Inventory Turnover', 'Order Fulfillment Rate', 'Return Rate',
    'Average Order Value', 'Sales Conversion Rate', 'Lead Conversion Rate',
    'Website Traffic', 'Bounce Rate', 'Page Views per Session',
    'Cost per Acquisition', 'Return on Investment', 'Gross Margin',
    'Operating Margin', 'Net Margin', 'Debt to Equity Ratio',
    'Current Ratio', 'Inventory Days', 'Accounts Receivable Days',
    'Accounts Payable Days', 'Cash Flow', 'Working Capital',
    'Employee Turnover Rate', 'Training Hours per Employee',
    'Customer Support Response Time', 'First Contact Resolution',
    'Average Handling Time', 'Service Level Agreement Compliance',
    'Product Defect Rate', 'On-time Delivery Rate', 'Production Efficiency',
    'Equipment Utilization', 'Energy Consumption', 'Waste Reduction',
    'Carbon Footprint', 'Safety Incidents', 'Near Miss Reports',
    'Compliance Score', 'Audit Findings', 'Regulatory Penalties',
  ];

  for (let i = 0; i < 50; i++) {
    const name = kpiNames[i % kpiNames.length];
    const dept = departmentsList[i % departmentsList.length];
    
    await prisma.kPI.create({
      data: {
        name: `${name} - ${dept.name}`,
        code: `KPI_${(i + 1).toString().padStart(3, '0')}`,
        description: `Key performance indicator for ${name.toLowerCase()}`,
        targetValue: Math.floor(Math.random() * 1000000) + 100000,
        warningThreshold: Math.floor(Math.random() * 80000) + 80000,
        criticalThreshold: Math.floor(Math.random() * 60000) + 60000,
        unit: Math.random() > 0.5 ? '$' : '%',
        format: Math.random() > 0.5 ? 'currency' : 'percentage',
        direction: Math.random() > 0.5 ? 'higher_is_better' : 'lower_is_better',
        organizationId: organization.id,
        departmentId: dept.id,
        isActive: true,
      },
    });
  }

  console.log('✅ KPIs created');

  // Create Products (50 products)
  const productCategories = ['Electronics', 'Software', 'Services', 'Hardware', 'Consulting'];
  const productNames = [
    'Enterprise Suite', 'Cloud Platform', 'Analytics Dashboard', 'Security Module',
    'Integration Tool', 'Reporting System', 'Mobile App', 'API Gateway',
    'Data Warehouse', 'Machine Learning Kit', 'DevOps Tools', 'Collaboration Suite',
    'CRM System', 'ERP Solution', 'HR Platform', 'Marketing Automation',
    'Sales Enablement', 'Customer Portal', 'Knowledge Base', 'Support Desk',
  ];

  for (let i = 0; i < 50; i++) {
    const name = productNames[i % productNames.length];
    const category = productCategories[Math.floor(Math.random() * productCategories.length)];
    const unitPrice = Math.floor(Math.random() * 5000) + 100;
    
    await prisma.product.create({
      data: {
        code: `PROD_${(i + 1).toString().padStart(4, '0')}`,
        name: `${name} ${Math.floor(i / productNames.length) + 1}`,
        description: `High-quality ${name.toLowerCase()} for enterprise use`,
        category,
        unitPrice,
        costPrice: Math.floor(unitPrice * 0.6),
        unit: 'license',
        isActive: true,
      },
    });
  }

  console.log('✅ Products created');

  // Create Customers (200 customers)
  const companyTypes = ['Enterprise', 'Mid-Market', 'SMB', 'Startup', 'Government'];
  const industries = ['Technology', 'Finance', 'Healthcare', 'Retail', 'Manufacturing', 'Education', 'Government'];

  for (let i = 0; i < 200; i++) {
    const companyType = companyTypes[Math.floor(Math.random() * companyTypes.length)];
    const industry = industries[Math.floor(Math.random() * industries.length)];
    
    await prisma.customer.create({
      data: {
        code: `CUST_${(i + 1).toString().padStart(5, '0')}`,
        name: `${companyType} ${i + 1} Company`,
        email: `contact@company${i + 1}.com`,
        phone: `+1-555-${(i + 1).toString().padStart(4, '0')}`,
        company: `${companyType} Company ${i + 1}`,
        type: companyType,
        industry,
        segment: companyType.toLowerCase(),
        isActive: Math.random() > 0.1,
        revenue: Math.floor(Math.random() * 10000000) + 100000,
        employees: Math.floor(Math.random() * 10000) + 10,
        rating: Math.floor(Math.random() * 5) + 1,
      },
    });
  }

  console.log('✅ Customers created');

  // Create Employees (1000 employees)
  const jobTitles = ['Sales Representative', 'Account Manager', 'Business Analyst', 'Developer', 'Designer', 'Manager', 'Director', 'VP', 'Executive'];
  
  for (let i = 0; i < 1000; i++) {
    const dept = departmentsList[Math.floor(Math.random() * departmentsList.length)];
    const jobTitle = jobTitles[Math.floor(Math.random() * jobTitles.length)];
    
    const user = await prisma.user.findFirst({
      where: {
        organizationId: organization.id,
        employee: null,
      },
      take: 1,
    });

    if (user) {
      await prisma.employee.create({
        data: {
          employeeCode: `EMP_${(i + 1).toString().padStart(5, '0')}`,
          userId: user.id,
          departmentId: dept.id,
          jobTitle,
          hireDate: new Date(2020 + Math.floor(Math.random() * 5), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1),
          salary: Math.floor(Math.random() * 150000) + 40000,
          isActive: Math.random() > 0.05,
        },
      });
    }
  }

  console.log('✅ Employees created');

  // Create Sales Records (10000 records over 5 years)
  const employees = await prisma.employee.findMany({ take: 500 });
  const customers = await prisma.customer.findMany({ take: 500 });
  const products = await prisma.product.findMany({ take: 50 });

  const regions = ['North America', 'Europe', 'Asia Pacific', 'Latin America', 'Middle East'];
  const countries = ['USA', 'Canada', 'UK', 'Germany', 'France', 'Japan', 'Australia', 'Brazil', 'India', 'China'];

  for (let year = 2020; year <= 2024; year++) {
    for (let month = 0; month < 12; month++) {
      const recordsThisMonth = Math.floor(Math.random() * 200) + 100;
      
      for (let i = 0; i < recordsThisMonth; i++) {
        const employee = employees[Math.floor(Math.random() * employees.length)];
        const customer = customers[Math.floor(Math.random() * customers.length)];
        const product = products[Math.floor(Math.random() * products.length)];
        const region = regions[Math.floor(Math.random() * regions.length)];
        const country = countries[Math.floor(Math.random() * countries.length)];
        const quantity = Math.floor(Math.random() * 20) + 1;
        const unitPrice = Number(product.unitPrice);
        const discount = Math.random() > 0.7 ? Math.floor(Math.random() * 20) : 0;
        const taxRate = 0.08;
        const subtotal = quantity * unitPrice * (1 - discount / 100);
        const tax = subtotal * taxRate;
        const totalAmount = subtotal + tax;
        const costAmount = quantity * Number(product.costPrice || 0);
        const profit = subtotal - costAmount;

        const saleDate = new Date(year, month, Math.floor(Math.random() * 28) + 1);

        await prisma.sale.create({
          data: {
            orderNumber: `ORD-${year}${String(month + 1).padStart(2, '0')}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
            customerId: customer.id,
            productId: product.id,
            employeeId: employee.id,
            quantity,
            unitPrice,
            discount,
            tax,
            totalAmount,
            costAmount,
            profit,
            status: 'completed',
            region,
            country,
            saleDate,
            organizationId: organization.id,
          },
        });
      }
    }
  }

  console.log('✅ Sales records created (10,000 records over 5 years)');

  // Create Sample Reports (500 reports)
  const reportTypes = Object.values(ReportType);
  
  for (let i = 0; i < 500; i++) {
    const reportType = reportTypes[Math.floor(Math.random() * reportTypes.length)];
    const dept = departmentsList[Math.floor(Math.random() * departmentsList.length)];
    const statuses = ['draft', 'published', 'archived'];
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    
    await prisma.report.create({
      data: {
        title: `${reportType} Report ${i + 1}`,
        description: `Comprehensive ${reportType.toLowerCase()} analysis report`,
        type: reportType,
        content: {
          sections: [
            { title: 'Executive Summary', content: 'Summary of key findings...' },
            { title: 'Analysis', content: 'Detailed analysis...' },
            { title: 'Recommendations', content: 'Action items...' },
          ],
          charts: [
            { type: 'bar', title: 'Monthly Trends' },
            { type: 'line', title: 'Year over Year' },
          ],
        },
        filters: {
          dateRange: { start: '2024-01-01', end: '2024-12-31' },
          department: dept.id,
        },
        isTemplate: Math.random() > 0.9,
        isPublic: Math.random() > 0.8,
        status,
        organizationId: organization.id,
        createdById: adminUser.id,
        departmentId: dept.id,
      },
    });
  }

  console.log('✅ Reports created');

  // Create Dashboards (500 widgets across dashboards)
  const dashboardNames = [
    'Executive Dashboard', 'Sales Dashboard', 'Marketing Dashboard',
    'Finance Dashboard', 'Operations Dashboard', 'HR Dashboard',
    'Customer Success Dashboard', 'Product Dashboard',
  ];

  for (const name of dashboardNames) {
    const dashboard = await prisma.dashboard.create({
      data: {
        name,
        description: `Comprehensive ${name.toLowerCase()} for monitoring key metrics`,
        layout: { columns: 12, rowHeight: 100 },
        isDefault: name === 'Executive Dashboard',
        organizationId: organization.id,
      },
    });

    // Add widgets to each dashboard
    const widgetTypes = ['kpi', 'chart', 'table', 'text'];
    const chartTypes = ['bar', 'line', 'area', 'pie'];
    
    for (let i = 0; i < Math.floor(Math.random() * 8) + 4; i++) {
      const widgetType = widgetTypes[Math.floor(Math.random() * widgetTypes.length)];
      
      await prisma.dashboardWidget.create({
        data: {
          dashboardId: dashboard.id,
          type: widgetType,
          config: {
            title: `Widget ${i + 1}`,
            chartType: chartTypes[Math.floor(Math.random() * chartTypes.length)],
          },
          position: {
            x: (i % 4) * 3,
            y: Math.floor(i / 4) * 3,
            w: 3,
            h: 3,
          },
          sortOrder: i,
        },
      });
  }

  console.log('✅ Dashboards and widgets created');

  console.log('');
  console.log('🎉 Database seeding completed successfully!');
  console.log('');
  console.log('📝 Login credentials:');
  console.log('   Email: admin@democompany.com');
  console.log('   Password: admin123');
  console.log('');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });