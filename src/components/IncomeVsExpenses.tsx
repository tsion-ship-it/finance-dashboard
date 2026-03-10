import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { MonthlySummary } from '../types';

interface IncomeVsExpensesProps {
  data: MonthlySummary[];
}

function formatNIS(amount: number): string {
  return amount.toLocaleString('he-IL', { style: 'currency', currency: 'ILS', maximumFractionDigits: 0 });
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-700 border border-slate-600 rounded-lg px-4 py-2 shadow-lg">
        <p className="font-bold text-slate-100 mb-1">{label}</p>
        {payload.map((entry: any) => (
          <p key={entry.name} style={{ color: entry.fill }}>
            {entry.name === 'income' ? 'הכנסות' : 'הוצאות'}: {formatNIS(entry.value)}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function IncomeVsExpenses({ data }: IncomeVsExpensesProps) {
  if (data.length === 0) return null;

  return (
    <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
      <h3 className="text-lg font-bold mb-4">הכנסות מול הוצאות</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis dataKey="month" tick={{ fill: '#cbd5e1', fontSize: 12 }} stroke="#94a3b8" />
          <YAxis tickFormatter={(v) => `₪${(v / 1000).toFixed(0)}K`} stroke="#94a3b8" />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            formatter={(value: string) => (
              <span className="text-slate-300">
                {value === 'income' ? 'הכנסות' : 'הוצאות'}
              </span>
            )}
          />
          <Bar dataKey="income" fill="#22c55e" radius={[4, 4, 0, 0]} />
          <Bar dataKey="expenses" fill="#ef4444" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
