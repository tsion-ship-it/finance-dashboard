import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { CategorySummary } from '../types';

interface CategoryPieChartProps {
  data: CategorySummary[];
}

function formatNIS(amount: number): string {
  return amount.toLocaleString('he-IL', { style: 'currency', currency: 'ILS', maximumFractionDigits: 0 });
}

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data: CategorySummary = payload[0].payload;
    return (
      <div className="bg-slate-700 border border-slate-600 rounded-lg px-4 py-3 shadow-lg max-w-[250px]">
        <p className="font-bold text-slate-100 mb-1">{data.category}</p>
        <p className="text-slate-300">{formatNIS(data.total)}</p>
        <p className="text-slate-400 text-sm mb-2">{data.count} עסקאות</p>
        {data.merchants && data.merchants.length > 0 && (
          <div className="border-t border-slate-600 pt-2 space-y-1">
            {data.merchants.slice(0, 5).map((m) => (
              <div key={m.name} className="flex justify-between text-xs">
                <span className="text-slate-300 truncate ml-2">{m.name}</span>
                <span className="text-slate-400 flex-shrink-0">{formatNIS(m.total)}</span>
              </div>
            ))}
            {data.merchants.length > 5 && (
              <p className="text-slate-500 text-xs">+{data.merchants.length - 5} נוספים</p>
            )}
          </div>
        )}
      </div>
    );
  }
  return null;
};

export default function CategoryPieChart({ data }: CategoryPieChartProps) {
  if (data.length === 0) return null;

  return (
    <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
      <h3 className="text-lg font-bold mb-4">הוצאות לפי קטגוריה</h3>
      <ResponsiveContainer width="100%" height={350}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={120}
            paddingAngle={2}
            dataKey="total"
            nameKey="category"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            formatter={(value: string) => (
              <span className="text-slate-300 text-sm">{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
