import { useState } from 'react';
import { TrendingUp, TrendingDown, Wallet, Tag, ChevronDown, ChevronUp } from 'lucide-react';
import { Transaction } from '../types';
import { getMonthKey, formatMonthKey } from '../utils/dateUtils';

interface SummaryCardsProps {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  topCategory: string;
  transactions: Transaction[];
}

interface MonthlyBreakdown {
  monthKey: string;
  label: string;
  income: number;
  expenses: number;
  balance: number;
  incomeSources: { description: string; total: number; count: number }[];
}

function formatNIS(amount: number): string {
  return amount.toLocaleString('he-IL', { style: 'currency', currency: 'ILS', maximumFractionDigits: 0 });
}

function computeMonthlyBreakdown(transactions: Transaction[]): MonthlyBreakdown[] {
  const map = new Map<string, { income: number; expenses: number; incomeSources: Map<string, { total: number; count: number }> }>();

  for (const tx of transactions) {
    const key = getMonthKey(tx.date);
    const entry = map.get(key) || { income: 0, expenses: 0, incomeSources: new Map() };
    if (tx.type === 'income') {
      entry.income += tx.amount;
      const desc = tx.merchant || tx.description;
      const src = entry.incomeSources.get(desc) || { total: 0, count: 0 };
      src.total += tx.amount;
      src.count += 1;
      entry.incomeSources.set(desc, src);
    } else {
      entry.expenses += tx.amount;
    }
    map.set(key, entry);
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([monthKey, { income, expenses, incomeSources }]) => ({
      monthKey,
      label: formatMonthKey(monthKey),
      income,
      expenses,
      balance: income - expenses,
      incomeSources: Array.from(incomeSources.entries())
        .map(([description, data]) => ({ description, ...data }))
        .sort((a, b) => b.total - a.total),
    }));
}

export default function SummaryCards({ totalIncome, totalExpenses, balance, topCategory, transactions }: SummaryCardsProps) {
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [expandedMonth, setExpandedMonth] = useState<string | null>(null);
  const monthlyBreakdown = computeMonthlyBreakdown(transactions);

  const cards = [
    {
      label: 'הוצאות',
      value: formatNIS(totalExpenses),
      icon: TrendingDown,
      color: 'text-red-400',
      bg: 'bg-red-500/10',
    },
    {
      label: 'מאזן',
      value: formatNIS(balance),
      icon: Wallet,
      color: balance >= 0 ? 'text-green-400' : 'text-red-400',
      bg: balance >= 0 ? 'bg-green-500/10' : 'bg-red-500/10',
    },
    {
      label: 'קטגוריה מובילה',
      value: topCategory,
      icon: Tag,
      color: 'text-blue-400',
      bg: 'bg-blue-500/10',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Income card with expandable monthly breakdown */}
        <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 rounded-lg bg-green-500/10">
              <TrendingUp className="w-5 h-5 text-green-400" />
            </div>
            <span className="text-sm text-slate-400">הכנסות</span>
          </div>
          <div className="text-xl font-bold text-green-400">{formatNIS(totalIncome)}</div>
          {monthlyBreakdown.length > 0 && (
            <button
              onClick={() => setShowBreakdown(!showBreakdown)}
              className="flex items-center gap-1 mt-2 text-xs text-slate-400 hover:text-green-400 transition-colors"
            >
              {showBreakdown ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              {showBreakdown ? 'הסתר פירוט' : 'פירוט חודשי'}
            </button>
          )}
        </div>

        {cards.map((card) => (
          <div
            key={card.label}
            className="bg-slate-800 rounded-xl p-5 border border-slate-700"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className={`p-2 rounded-lg ${card.bg}`}>
                <card.icon className={`w-5 h-5 ${card.color}`} />
              </div>
              <span className="text-sm text-slate-400">{card.label}</span>
            </div>
            <div className={`text-xl font-bold ${card.color}`}>{card.value}</div>
          </div>
        ))}
      </div>

      {/* Monthly income vs expenses breakdown */}
      {showBreakdown && monthlyBreakdown.length > 0 && (
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
          <h4 className="text-sm font-medium text-slate-300 mb-3">הכנסות מול הוצאות לפי חודש</h4>
          <div className="space-y-3">
            {monthlyBreakdown.map((month) => (
              <div key={month.monthKey}>
                <div className="flex items-center justify-between text-sm">
                  <button
                    onClick={() => setExpandedMonth(expandedMonth === month.monthKey ? null : month.monthKey)}
                    className="font-medium text-slate-200 hover:text-white transition-colors flex items-center gap-1"
                  >
                    {month.incomeSources.length > 0 && (
                      expandedMonth === month.monthKey
                        ? <ChevronUp className="w-3 h-3 text-slate-400" />
                        : <ChevronDown className="w-3 h-3 text-slate-400" />
                    )}
                    {month.label}
                  </button>
                  <div className="flex items-center gap-4">
                    <span className="text-green-400">{formatNIS(month.income)}</span>
                    <span className="text-slate-500">/</span>
                    <span className="text-red-400">{formatNIS(month.expenses)}</span>
                    <span className={`font-medium ${month.balance >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {formatNIS(month.balance)}
                    </span>
                  </div>
                </div>
                {/* Progress bar */}
                {(month.income > 0 || month.expenses > 0) && (
                  <div className="flex h-1.5 rounded-full overflow-hidden mt-1.5 bg-slate-700">
                    {month.income > 0 && (
                      <div
                        className="bg-green-500 rounded-r-full"
                        style={{ width: `${(month.income / (month.income + month.expenses)) * 100}%` }}
                      />
                    )}
                    {month.expenses > 0 && (
                      <div
                        className="bg-red-500 rounded-l-full"
                        style={{ width: `${(month.expenses / (month.income + month.expenses)) * 100}%` }}
                      />
                    )}
                  </div>
                )}
                {/* Expanded income sources for this month */}
                {expandedMonth === month.monthKey && month.incomeSources.length > 0 && (
                  <div className="mt-2 mr-4 space-y-1 border-r border-slate-700 pr-3">
                    {month.incomeSources.map((src) => (
                      <div key={src.description} className="flex items-center justify-between text-xs text-slate-400">
                        <span className="truncate">
                          {src.description}
                          {src.count > 1 && <span className="text-slate-500 mr-1">×{src.count}</span>}
                        </span>
                        <span className="text-green-400/80 shrink-0 mr-3">{formatNIS(src.total)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
