import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { CategorySummary } from '../types';

interface CategoryBreakdownProps {
  data: CategorySummary[];
  totalExpenses: number;
}

function formatNIS(amount: number): string {
  return '₪' + amount.toLocaleString('he-IL', { maximumFractionDigits: 0 });
}

export default function CategoryBreakdown({ data, totalExpenses }: CategoryBreakdownProps) {
  const [expanded, setExpanded] = useState<string | null>(null);

  if (data.length === 0) return null;

  const maxTotal = Math.max(...data.map((d) => d.total));

  return (
    <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
      <h3 className="text-lg font-bold mb-5">הוצאות לפי קטגוריות</h3>
      <div className="space-y-2">
        {data.map((cat) => {
          const pct = maxTotal > 0 ? (cat.total / maxTotal) * 100 : 0;
          const share = totalExpenses > 0 ? ((cat.total / totalExpenses) * 100).toFixed(1) : '0';
          const isExpanded = expanded === cat.category;

          return (
            <div key={cat.category}>
              <div
                className="cursor-pointer rounded-lg p-2 -mx-2 hover:bg-slate-700/40 transition-colors"
                onClick={() => setExpanded(isExpanded ? null : cat.category)}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2 min-w-0">
                    {isExpanded
                      ? <ChevronUp className="w-4 h-4 text-slate-400 flex-shrink-0" />
                      : <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0" />
                    }
                    <span
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span className="text-sm font-medium truncate">{cat.category}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm flex-shrink-0">
                    <span className="text-slate-400">{share}%</span>
                    <span className="text-slate-500 text-xs">{cat.count}</span>
                    <span className="font-bold min-w-[80px] text-left" style={{ color: cat.color }}>
                      {formatNIS(cat.total)}
                    </span>
                  </div>
                </div>
                <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden mr-6">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%`, backgroundColor: cat.color }}
                  />
                </div>
              </div>

              {isExpanded && cat.merchants.length > 0 && (
                <div className="mr-9 mt-1 mb-2 space-y-1 border-r-2 pr-3" style={{ borderColor: cat.color + '40' }}>
                  {cat.merchants.map((m) => (
                    <div key={m.name} className="flex items-center justify-between text-xs">
                      <span className="text-slate-300 truncate max-w-[55%]">{m.name}</span>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="text-slate-500">{m.count}x</span>
                        <span className="text-slate-300 font-medium">{formatNIS(m.total)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
