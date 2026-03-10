import { useState } from 'react';
import { Check, X, Sparkles, CheckCheck, XCircle } from 'lucide-react';
import { AISuggestion } from '../utils/aiCategorize';
import { CATEGORY_COLORS } from '../utils/categorize';

interface AiReviewModalProps {
  suggestions: AISuggestion[];
  onConfirm: (approved: AISuggestion[]) => void;
  onClose: () => void;
}

function formatNIS(amount: number): string {
  return '₪' + amount.toLocaleString('he-IL', { maximumFractionDigits: 0 });
}

export default function AiReviewModal({ suggestions, onConfirm, onClose }: AiReviewModalProps) {
  const [items, setItems] = useState<AISuggestion[]>(
    suggestions.map((s) => ({ ...s, approved: true }))
  );

  const toggleItem = (id: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, approved: !item.approved } : item))
    );
  };

  const approveAll = () => {
    setItems((prev) => prev.map((item) => ({ ...item, approved: true })));
  };

  const rejectAll = () => {
    setItems((prev) => prev.map((item) => ({ ...item, approved: false })));
  };

  const approvedCount = items.filter((i) => i.approved).length;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div
        className="bg-slate-800 border border-slate-700 rounded-xl w-full max-w-2xl max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-700">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-400" />
            <h3 className="text-lg font-bold">תוצאות שיוך AI</h3>
            <span className="text-sm text-slate-400 mr-2">
              {approvedCount}/{items.length} מאושרות
            </span>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Bulk actions */}
        <div className="flex items-center gap-2 px-5 py-3 border-b border-slate-700/50">
          <button
            onClick={approveAll}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg
                       bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-colors"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            אשר הכל
          </button>
          <button
            onClick={rejectAll}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg
                       bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
          >
            <XCircle className="w-3.5 h-3.5" />
            דחה הכל
          </button>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-2">
          {items.map((item) => {
            const color = CATEGORY_COLORS[item.newCategory] || '#94a3b8';
            return (
              <div
                key={item.id}
                onClick={() => toggleItem(item.id)}
                className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all border ${
                  item.approved
                    ? 'bg-slate-700/50 border-slate-600 hover:bg-slate-700'
                    : 'bg-slate-800/50 border-slate-700/50 opacity-50 hover:opacity-70'
                }`}
              >
                {/* Checkbox */}
                <div
                  className={`w-6 h-6 rounded flex-shrink-0 flex items-center justify-center border-2 transition-colors ${
                    item.approved
                      ? 'bg-green-500 border-green-500'
                      : 'border-slate-500 bg-transparent'
                  }`}
                >
                  {item.approved && <Check className="w-4 h-4 text-white" />}
                </div>

                {/* Transaction info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium truncate max-w-[50%]">
                      {item.description}
                    </span>
                    <span className="text-sm text-slate-400 flex-shrink-0">
                      {formatNIS(item.amount)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-slate-500">אחר</span>
                    <span className="text-xs text-slate-500">→</span>
                    <span
                      className="text-xs px-2 py-0.5 rounded-full font-medium"
                      style={{
                        backgroundColor: color + '20',
                        color: color,
                      }}
                    >
                      {item.newCategory}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-5 border-t border-slate-700">
          <button
            onClick={() => onConfirm(items.filter((i) => i.approved))}
            disabled={approvedCount === 0}
            className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-700 disabled:text-slate-500
                       rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
          >
            <Check className="w-4 h-4" />
            אשר {approvedCount} שינויים
          </button>
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-slate-700 hover:bg-slate-600 rounded-lg font-medium transition-colors"
          >
            ביטול
          </button>
        </div>
      </div>
    </div>
  );
}
