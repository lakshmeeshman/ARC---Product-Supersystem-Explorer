import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  iconBgColor?: string;
  iconColor?: string;
  onClick?: () => void;
  clickable?: boolean;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  iconBgColor = 'bg-teal-50',
  iconColor = 'text-teal-700',
  onClick,
  clickable = false,
}) => {
  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-2xl p-5 border border-slate-200/80 shadow-archroma shadow-archroma-hover ${
        clickable ? 'cursor-pointer hover:border-slate-300' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-xs font-bold tracking-wider uppercase text-slate-400">
            {title}
          </div>
          <div className="mt-2 text-2xl sm:text-3xl font-black tracking-tight text-slate-900 font-mono">
            {value}
          </div>
          {subtitle && (
            <div className="mt-1 text-xs font-medium text-slate-500 truncate max-w-[200px]" title={subtitle}>
              {subtitle}
            </div>
          )}
        </div>
        <div className={`p-3 rounded-xl shrink-0 ${iconBgColor} ${iconColor}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
};
