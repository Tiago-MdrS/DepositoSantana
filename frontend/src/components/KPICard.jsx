import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

export function KPICard({ title, value, subtitle, icon: Icon, trend, alert }) {
  const isPositive = trend >= 0;

  return (
    <div className="bg-white border border-yellow-300 rounded-xl p-6 shadow-sm">
      
      {/* Top */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm font-medium text-gray-600">
          {title}
        </p>

        <div
          className={`p-2 rounded-lg ${
            alert ? 'bg-yellow-100' : 'bg-yellow-400'
          }`}
        >
          <Icon
            className={`w-5 h-5 ${
              alert ? 'text-yellow-600' : 'text-black'
            }`}
          />
        </div>
      </div>

      {/* Value */}
      <h3 className="text-2xl font-bold mb-1 text-black">
        {value}
      </h3>

      {/* Bottom */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-gray-500">
          {subtitle}
        </p>

        {trend !== undefined && (
          <div
            className={`flex items-center gap-1 text-xs font-semibold ${
              isPositive ? 'text-green-600' : 'text-red-600'
            }`}
          >
            {isPositive ? (
              <TrendingUp className="w-3 h-3" />
            ) : (
              <TrendingDown className="w-3 h-3" />
            )}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
    </div>
  );
}