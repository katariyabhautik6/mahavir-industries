import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

export function MonthlyOrdersChart({ data, currency = 'INR' }) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-card min-w-0">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-base font-bold text-navy-950 dark:text-white">
            Monthly Orders
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Monthly order total in INR
          </p>
        </div>
        <div className="w-9 h-9 rounded-xl bg-navy-50 dark:bg-slate-800 text-navy-800 dark:text-softblue-300 flex items-center justify-center">
          <BarChart3 className="w-4 h-4" />
        </div>
      </div>

      {data.length === 0 ? (
        <div className="h-56 flex items-center justify-center text-sm text-slate-400">
          No order records available yet.
        </div>
      ) : (
        <div className="h-56 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 12, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(val) =>
                  val >= 1000 ? `₹${Math.round(val / 1000)}k` : `₹${val}`
                }
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0B2242',
                  border: 'none',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '12px',
                }}
                formatter={(value) => [formatCurrency(value, currency), 'Order Value']}
              />
              <Bar dataKey="value" fill="#163B6B" radius={[8, 8, 0, 0]} maxBarSize={38} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
