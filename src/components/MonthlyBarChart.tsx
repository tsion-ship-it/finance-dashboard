import { MerchantSummary } from '../types';

interface MonthlyBarChartProps {
  data: MerchantSummary[];
}

function formatNIS(amount: number): string {
  return '₪' + amount.toLocaleString('he-IL', { maximumFractionDigits: 0 });
}

const COLORS = [
  '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', '#d946ef',
  '#ec4899', '#f43f5e', '#f97316', '#eab308', '#22c55e',
];

export default function MonthlyBarChart({ data }: MonthlyBarChartProps) {
  if (data.length === 0) return null;

  const maxTotal = Math.max(...data.map((d) => d.total));

  return (
    <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
      <h3 className="text-lg font-bold mb-5">10 בתי עסק מובילים</h3>
      <div className="space-y-3">
        {data.map((merchant, index) => {
          const pct = maxTotal > 0 ? (merchant.total / maxTotal) * 100 : 0;
          const color = COLORS[index % COLORS.length];
          return (
            <div key={merchant.merchant} className="group">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium truncate max-w-[60%]">
                  {merchant.merchant}
                </span>
                <div className="flex items-center gap-3 text-sm flex-shrink-0">
                  <span className="text-slate-400">{merchant.count} עסקאות</span>
                  <span className="font-bold" style={{ color }}>
                    {formatNIS(merchant.total)}
                  </span>
                </div>
              </div>
              <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${pct}%`, backgroundColor: color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
