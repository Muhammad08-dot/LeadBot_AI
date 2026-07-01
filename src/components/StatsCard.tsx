import { ReactNode } from 'react';

interface StatsCardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  icon: ReactNode;
  iconColor: string;
  iconBg: string;
}

export default function StatsCard({ title, value, change, changeType = 'neutral', icon, iconColor, iconBg }: StatsCardProps) {
  return (
    <div className="glass-card rounded-xl p-5 hover:border-dark-500/50 transition-all duration-300 group">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-dark-400 uppercase tracking-wider">{title}</p>
          <p className="mt-2 text-2xl font-bold text-white">{value}</p>
          {change && (
            <p className={`mt-1 text-xs font-medium ${
              changeType === 'positive' ? 'text-brand-400' : changeType === 'negative' ? 'text-red-400' : 'text-dark-400'
            }`}>
              {change}
            </p>
          )}
        </div>
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${iconBg} group-hover:scale-110 transition-transform`}>
          <span className={iconColor}>{icon}</span>
        </div>
      </div>
    </div>
  );
}
