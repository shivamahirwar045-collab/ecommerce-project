import React from 'react';
import { IndianRupee, ShoppingCart, Users, PackageCheck, TrendingUp } from 'lucide-react';
import { StatCard } from '../common/StatCard';
import { formatCurrency, formatNumber } from '../../utils/formatters';

export const KPISection = ({ data }) => {
  const overview = data?.overview || {
    totalRevenue: 0,
    revenueGrowth: null,
    totalOrders: 0,
    processingOrders: 0,
    totalCustomers: 0,
    vipCount: 0,
    productsSold: 0,
    categoriesCount: 0,
    averageOrderValue: 0,
  };

  const kpiList = [
    {
      title: 'Total Revenue',
      value: formatCurrency(overview.totalRevenue || 0),
      change: overview.revenueGrowth || 'Live',
      isPositive: overview.revenueGrowthPercent !== null && overview.revenueGrowthPercent !== undefined ? overview.revenueGrowthPercent >= 0 : true,
      subtitle: 'Excludes cancelled & failed',
      icon: IndianRupee,
      colorScheme: 'burgundy',
    },
    {
      title: 'Total Orders',
      value: formatNumber(overview.totalOrders || 0),
      change: `${formatNumber(overview.recognizedOrders ?? overview.totalOrders ?? 0)} active`,
      isPositive: true,
      subtitle: `${overview.processingOrders ?? overview.processingCount ?? 0} awaiting dispatch`,
      icon: ShoppingCart,
      colorScheme: 'coral',
    },
    {
      title: 'Total Customers',
      value: formatNumber(overview.totalCustomers || 0),
      change: `${formatNumber(overview.vipCount ?? 0)} VIP`,
      isPositive: true,
      subtitle: 'Registered customer profiles',
      icon: Users,
      colorScheme: 'warm',
    },
    {
      title: 'Products Sold',
      value: formatNumber(overview.productsSold || 0),
      change: `${formatNumber(overview.totalActiveProducts ?? 0)} SKUs`,
      isPositive: true,
      subtitle: `Across ${overview.categoriesCount ?? 0} categories`,
      icon: PackageCheck,
      colorScheme: 'green',
    },
    {
      title: 'Avg. Order Value',
      value: formatCurrency(overview.averageOrderValue || 0),
      change: `${formatNumber(overview.deliveredOrders ?? 0)} delivered`,
      isPositive: true,
      subtitle: 'Recognized order average',
      icon: TrendingUp,
      colorScheme: 'blush',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-2.5 sm:gap-4">
      {kpiList.map((kpi, idx) => (
        <StatCard
          key={idx}
          title={kpi.title}
          value={kpi.value}
          change={kpi.change}
          isPositive={kpi.isPositive}
          subtitle={kpi.subtitle}
          icon={kpi.icon}
          colorScheme={kpi.colorScheme}
        />
      ))}
    </div>
  );
};
