
import React from 'react';
import Tooltip from './Tooltip';

interface MetricsCardProps {
  label: string;
  value: string | number;
  description: string;
  icon: React.ReactNode;
  trend?: {
    value: number;
    isUpward: boolean;
  };
}

const MetricsCard: React.FC<MetricsCardProps> = ({ label, value, description, icon, trend }) => {
  return (
    <div className="glass-card p-6 rounded-2xl transition-all hover:shadow-lg group">
      <div className="flex justify-between items-start mb-4">
        <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
          {icon}
        </div>
        {trend && (
          <Tooltip content={`${trend.isUpward ? 'Increased' : 'Decreased'} by ${trend.value}% compared to last period`}>
            <span className={`text-xs font-semibold px-2 py-1 rounded-full cursor-help ${trend.isUpward ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {trend.isUpward ? '↑' : '↓'} {trend.value}%
            </span>
          </Tooltip>
        )}
      </div>
      <div className="flex items-center gap-1.5 mb-1">
        <h3 className="text-slate-500 text-sm font-medium uppercase tracking-wider">{label}</h3>
        <Tooltip content={`Detailed view for ${label}: ${description}`}>
          <svg className="w-3.5 h-3.5 text-slate-300 hover:text-slate-500 transition-colors cursor-help" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
        </Tooltip>
      </div>
      <div className="text-3xl font-bold text-slate-900 mb-2">{value}</div>
      <p className="text-slate-400 text-sm">{description}</p>
    </div>
  );
};

export default MetricsCard;
