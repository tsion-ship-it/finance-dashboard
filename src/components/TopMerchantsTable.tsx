import { MerchantSummary } from '../types';

interface TopMerchantsTableProps {
  data: MerchantSummary[];
}

function formatNIS(amount: number): string {
  return amount.toLocaleString('he-IL', { style: 'currency', currency: 'ILS', maximumFractionDigits: 0 });
}

export default function TopMerchantsTable({ data }: TopMerchantsTableProps) {
  if (data.length === 0) return null;

  return (
    <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
      <h3 className="text-lg font-bold mb-4">בתי עסק מובילים</h3>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-700">
              <th className="text-right py-3 px-4 text-slate-400 font-medium">#</th>
              <th className="text-right py-3 px-4 text-slate-400 font-medium">בית עסק</th>
              <th className="text-right py-3 px-4 text-slate-400 font-medium">סה״כ</th>
              <th className="text-right py-3 px-4 text-slate-400 font-medium">עסקאות</th>
            </tr>
          </thead>
          <tbody>
            {data.map((merchant, index) => (
              <tr key={merchant.merchant} className="border-b border-slate-700/50 hover:bg-slate-700/30">
                <td className="py-3 px-4 text-slate-500">{index + 1}</td>
                <td className="py-3 px-4 font-medium">{merchant.merchant}</td>
                <td className="py-3 px-4 text-red-400">{formatNIS(merchant.total)}</td>
                <td className="py-3 px-4 text-slate-400">{merchant.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
