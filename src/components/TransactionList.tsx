import { useState, useMemo } from 'react';
import { Search, ArrowUpDown } from 'lucide-react';
import { Transaction } from '../types';
import { formatDate } from '../utils/dateUtils';
import { CATEGORY_COLORS } from '../utils/categorize';
import CategoryEditor from './CategoryEditor';

interface TransactionListProps {
  transactions: Transaction[];
  onCategoryChange: (id: string, newCategory: string, remember: boolean) => void;
}

function formatNIS(amount: number): string {
  return amount.toLocaleString('he-IL', { style: 'currency', currency: 'ILS', maximumFractionDigits: 2 });
}

type SortField = 'date' | 'amount' | 'description' | 'category';
type SortDir = 'asc' | 'desc';

export default function TransactionList({ transactions, onCategoryChange }: TransactionListProps) {
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [filterCategory, setFilterCategory] = useState<string>('');

  const categories = useMemo(() => {
    const cats = new Set(transactions.map((t) => t.category));
    return Array.from(cats).sort();
  }, [transactions]);

  const filtered = useMemo(() => {
    let list = transactions;

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (t) =>
          t.description.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
      );
    }

    if (filterCategory) {
      list = list.filter((t) => t.category === filterCategory);
    }

    list = [...list].sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case 'date':
          cmp = a.date.getTime() - b.date.getTime();
          break;
        case 'amount':
          cmp = a.amount - b.amount;
          break;
        case 'description':
          cmp = a.description.localeCompare(b.description, 'he');
          break;
        case 'category':
          cmp = a.category.localeCompare(b.category, 'he');
          break;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return list;
  }, [transactions, search, filterCategory, sortField, sortDir]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  const editingTransaction = editingId
    ? transactions.find((t) => t.id === editingId)
    : null;

  return (
    <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
      <h3 className="text-lg font-bold mb-4">רשימת עסקאות ({filtered.length})</h3>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="חיפוש..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-700 border border-slate-600 rounded-lg py-2 pr-10 pl-4 text-sm
                       focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="bg-slate-700 border border-slate-600 rounded-lg py-2 px-4 text-sm
                     focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">כל הקטגוריות</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-slate-800">
            <tr className="border-b border-slate-700">
              {[
                { field: 'date' as SortField, label: 'תאריך' },
                { field: 'description' as SortField, label: 'תיאור' },
                { field: 'category' as SortField, label: 'קטגוריה' },
                { field: 'amount' as SortField, label: 'סכום' },
              ].map(({ field, label }) => (
                <th
                  key={field}
                  className="text-right py-3 px-3 text-slate-400 font-medium cursor-pointer hover:text-white"
                  onClick={() => toggleSort(field)}
                >
                  <span className="flex items-center gap-1">
                    {label}
                    <ArrowUpDown className="w-3 h-3" />
                  </span>
                </th>
              ))}
              <th className="text-right py-3 px-3 text-slate-400 font-medium">מקור</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((tx) => (
              <tr key={tx.id} className="border-b border-slate-700/50 hover:bg-slate-700/30">
                <td className="py-2 px-3 text-slate-400 whitespace-nowrap">{formatDate(tx.date)}</td>
                <td className="py-2 px-3 max-w-[200px] truncate">{tx.description}</td>
                <td className="py-2 px-3">
                  <button
                    onClick={() => setEditingId(tx.id)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs
                               hover:ring-2 hover:ring-blue-500 transition-all"
                    style={{
                      backgroundColor: `${CATEGORY_COLORS[tx.category] || '#94a3b8'}20`,
                      color: CATEGORY_COLORS[tx.category] || '#94a3b8',
                    }}
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: CATEGORY_COLORS[tx.category] || '#94a3b8' }}
                    />
                    {tx.category}
                  </button>
                </td>
                <td className={`py-2 px-3 font-medium whitespace-nowrap ${
                  tx.type === 'income' ? 'text-green-400' : 'text-red-400'
                }`}>
                  {tx.type === 'income' ? '+' : '-'}{formatNIS(tx.amount)}
                </td>
                <td className="py-2 px-3 text-slate-500 text-xs">
                  {tx.source === 'credit' ? 'אשראי' : 'בנק'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editingTransaction && (
        <CategoryEditor
          currentCategory={editingTransaction.category}
          transactionDescription={editingTransaction.description}
          onSave={(newCategory, remember) => onCategoryChange(editingTransaction.id, newCategory, remember)}
          onClose={() => setEditingId(null)}
        />
      )}
    </div>
  );
}
