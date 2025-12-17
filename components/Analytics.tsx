'use client';

import React from 'react';
import { Campaign } from '@/lib/store';
import MetricCard from './MetricCard';
import { DollarSign, Eye, MousePointer, Target, TrendingUp, BarChart3, Zap, Activity } from 'lucide-react';

interface AnalyticsProps {
  readonly campaigns: Campaign[];
}

export default function Analytics({ campaigns }: Readonly<AnalyticsProps>) {
  const totalSpend = campaigns.reduce((sum, c) => sum + c.spent, 0);
  const totalImpressions = campaigns.reduce((sum, c) => sum + c.impressions, 0);
  const totalClicks = campaigns.reduce((sum, c) => sum + c.clicks, 0);
  const totalConversions = campaigns.reduce((sum, c) => sum + c.conversions, 0);

  const avgCPC = totalClicks > 0 ? (totalSpend / totalClicks) : 0;
  const avgCPM = totalImpressions > 0 ? ((totalSpend / totalImpressions) * 1000) : 0;
  const ctr = totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100) : 0;
  const conversionRate = totalClicks > 0 ? ((totalConversions / totalClicks) * 100) : 0;

  // Mock trend data (in a real app, this would come from historical data)
  const mockTrend = (value: number) => ({
    value: Math.abs(value * 0.1),
    direction: (value > 0 ? 'up' : value < 0 ? 'down' : 'neutral') as 'up' | 'down' | 'neutral',
  });

  return (
    <div className="space-y-6">
      {/* Hero Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          label="Total Ad Spend"
          value={`$${totalSpend.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          icon={<DollarSign className="w-6 h-6" />}
          trend={mockTrend(totalSpend)}
          comparison="vs last period"
          variant="default"
        />
        <MetricCard
          label="Impressions"
          value={totalImpressions.toLocaleString()}
          icon={<Eye className="w-6 h-6" />}
          trend={mockTrend(totalImpressions)}
          comparison="vs last period"
        />
        <MetricCard
          label="Clicks"
          value={totalClicks.toLocaleString()}
          icon={<MousePointer className="w-6 h-6" />}
          trend={mockTrend(totalClicks)}
          comparison="vs last period"
        />
        <MetricCard
          label="Conversions"
          value={totalConversions.toLocaleString()}
          icon={<Target className="w-6 h-6" />}
          trend={mockTrend(totalConversions)}
          comparison="vs last period"
          variant="success"
        />
      </div>

      {/* Secondary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          label="Avg. CPC"
          value={`$${avgCPC.toFixed(2)}`}
          icon={<TrendingUp className="w-6 h-6" />}
          trend={mockTrend(-avgCPC)}
          comparison="Lower is better"
        />
        <MetricCard
          label="Avg. CPM"
          value={`$${avgCPM.toFixed(2)}`}
          icon={<BarChart3 className="w-6 h-6" />}
          trend={mockTrend(-avgCPM)}
          comparison="Lower is better"
        />
        <MetricCard
          label="CTR"
          value={`${ctr.toFixed(2)}%`}
          icon={<Zap className="w-6 h-6" />}
          trend={mockTrend(ctr)}
          comparison="vs last period"
        />
        <MetricCard
          label="Conversion Rate"
          value={`${conversionRate.toFixed(2)}%`}
          icon={<Activity className="w-6 h-6" />}
          trend={mockTrend(conversionRate)}
          comparison="vs last period"
          variant="success"
        />
      </div>
    </div>
  );
}
