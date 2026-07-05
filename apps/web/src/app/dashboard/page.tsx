'use client';

import { MainLayout } from '@/components/layout/main-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  ShoppingCart,
  Target,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

const revenueData = [
  { month: 'Jan', revenue: 45000, profit: 15000 },
  { month: 'Feb', revenue: 52000, profit: 18000 },
  { month: 'Mar', revenue: 48000, profit: 16000 },
  { month: 'Apr', revenue: 61000, profit: 22000 },
  { month: 'May', revenue: 55000, profit: 19000 },
  { month: 'Jun', revenue: 67000, profit: 25000 },
];

const salesByRegion = [
  { name: 'North America', value: 450000 },
  { name: 'Europe', value: 320000 },
  { name: 'Asia Pacific', value: 280000 },
  { name: 'Latin America', value: 150000 },
];

const topProducts = [
  { name: 'Product A', sales: 4500, revenue: 125000 },
  { name: 'Product B', sales: 3800, revenue: 98000 },
  { name: 'Product C', sales: 3200, revenue: 85000 },
  { name: 'Product D', sales: 2800, revenue: 72000 },
  { name: 'Product E', sales: 2100, revenue: 54000 },
];

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

export default function DashboardPage() {
  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground">
              Welcome back! Here's what's happening with your business.
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline">Export</Button>
            <Button>Create Report</Button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <KPICard
            title="Total Revenue"
            value="$1,245,000"
            change={12.5}
            trend="up"
            icon={DollarSign}
          />
          <KPICard
            title="Total Customers"
            value="12,345"
            change={8.2}
            trend="up"
            icon={Users}
          />
          <KPICard
            title="Total Orders"
            value="45,678"
            change={-2.4}
            trend="down"
            icon={ShoppingCart}
          />
          <KPICard
            title="Conversion Rate"
            value="3.24%"
            change={0.8}
            trend="up"
            icon={Target}
          />
        </div>

        {/* Charts Row */}
        <div className="grid gap-4 lg:grid-cols-2">
          {/* Revenue Chart */}
          <Card className="col-span-1">
            <CardHeader>
              <CardTitle>Revenue Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={revenueData}>
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="month" className="text-xs" />
                    <YAxis className="text-xs" tickFormatter={(value) => `$${value / 1000}k`} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                      formatter={(value: number) => [`$${value.toLocaleString()}`, '']}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#3b82f6"
                      fillOpacity={1}
                      fill="url(#colorRevenue)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Sales by Region */}
          <Card className="col-span-1">
            <CardHeader>
              <CardTitle>Sales by Region</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={salesByRegion}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                      label={({ name, percent }) =>
                        `${name} ${(percent * 100).toFixed(0)}%`
                      }
                      labelLine={false}
                    >
                      {salesByRegion.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                      formatter={(value: number) => [
                        `$${value.toLocaleString()}`,
                        'Revenue',
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bottom Section */}
        <div className="grid gap-4 lg:grid-cols-2">
          {/* Top Products */}
          <Card>
            <CardHeader>
              <CardTitle>Top Products</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topProducts.map((product, index) => (
                  <div
                    key={product.name}
                    className="flex items-center justify-between p-3 rounded-lg border bg-muted/50"
                  >
                    <div className="flex items-center space-x-3">
                      <span className="text-lg font-bold text-muted-foreground w-6">
                        {index + 1}
                      </span>
                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {product.sales.toLocaleString()} units
                        </p>
                      </div>
                    </div>
                    <p className="font-semibold">
                      ${product.revenue.toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <ActivityItem
                  title="Report Generated"
                  description="Monthly sales report was generated"
                  time="5 minutes ago"
                  type="report"
                />
                <ActivityItem
                  title="KPI Alert"
                  description="Revenue KPI exceeded target by 15%"
                  time="1 hour ago"
                  type="alert"
                />
                <ActivityItem
                  title="New User"
                  description="John Smith joined the platform"
                  time="2 hours ago"
                  type="user"
                />
                <ActivityItem
                  title="Export Completed"
                  description="Q1 data export was completed"
                  time="3 hours ago"
                  type="export"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
}

interface KPICardProps {
  title: string;
  value: string;
  change: number;
  trend: 'up' | 'down';
  icon: React.ElementType;
}

function KPICard({ title, value, change, trend, icon: Icon }: KPICardProps) {
  const isPositive = (trend === 'up' && change > 0) || (trend === 'down' && change < 0);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <div className="flex items-center mt-1">
          {isPositive ? (
            <ArrowUpRight className="h-4 w-4 text-green-500" />
          ) : (
            <ArrowDownRight className="h-4 w-4 text-red-500" />
          )}
          <span
            className={`text-xs font-medium ${
              isPositive ? 'text-green-500' : 'text-red-500'
            }`}
          >
            {Math.abs(change)}%
          </span>
          <span className="text-xs text-muted-foreground ml-1">vs last month</span>
        </div>
      </CardContent>
    </Card>
  );
}

interface ActivityItemProps {
  title: string;
  description: string;
  time: string;
  type: 'report' | 'alert' | 'user' | 'export';
}

function ActivityItem({ title, description, time, type }: ActivityItemProps) {
  const typeColors = {
    report: 'bg-blue-100 text-blue-800',
    alert: 'bg-yellow-100 text-yellow-800',
    user: 'bg-green-100 text-green-800',
    export: 'bg-purple-100 text-purple-800',
  };

  return (
    <div className="flex items-start space-x-3">
      <div
        className={`mt-1 h-2 w-2 rounded-full ${
          typeColors[type].split(' ')[0].replace('bg-', 'bg-')
        }`}
      />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium">{title}</p>
        <p className="text-sm text-muted-foreground truncate">{description}</p>
      </div>
      <p className="text-xs text-muted-foreground">{time}</p>
    </div>
  );
}