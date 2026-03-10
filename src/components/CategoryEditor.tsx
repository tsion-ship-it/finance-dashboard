import { useState } from 'react';
import { X, Brain } from 'lucide-react';
import { getAllCategories, CATEGORY_COLORS } from '../utils/categorize';

interface CategoryEditorProps {
  currentCategory: string;
  transactionDescription: string;
  onSave: (newCategory: string, remember: boolean) => void;
  onClose: () => void;
}

export default function CategoryEditor({
  currentCategory,
  transactionDescription,
  onSave,
  onClose,
}: CategoryEditorProps) {
  const [selected, setSelected] = useState(currentCategory);
  const [remember, setRemember] = useState(false);
  const categories = getAllCategories();
  const changed = selected !== currentCategory;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-slate-800 border border-slate-700 rounded-xl p-6 w-full max-w-md mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold">שינוי קטגוריה</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-slate-400 text-sm mb-4 truncate">{transactionDescription}</p>

        <div className="grid grid-cols-2 gap-2 max-h-80 overflow-y-auto">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelected(cat)}
              className={`px-3 py-2 rounded-lg text-sm text-right transition-colors ${
                selected === cat
                  ? 'ring-2 ring-blue-500 bg-slate-700'
                  : 'bg-slate-700/50 hover:bg-slate-700'
              }`}
            >
              <span
                className="inline-block w-3 h-3 rounded-full ml-2"
                style={{ backgroundColor: CATEGORY_COLORS[cat] || '#94a3b8' }}
              />
              {cat}
            </button>
          ))}
        </div>

        {changed && (
          <label
            className="flex items-center gap-2 mt-4 p-3 rounded-lg bg-blue-500/10 border border-blue-500/30
                       cursor-pointer hover:bg-blue-500/15 transition-colors"
          >
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="w-4 h-4 rounded accent-blue-500"
            />
            <Brain className="w-4 h-4 text-blue-400 flex-shrink-0" />
            <span className="text-sm text-blue-300">
              לזכור לפעם הבאה עבור "{transactionDescription.slice(0, 25)}{transactionDescription.length > 25 ? '…' : ''}"
            </span>
          </label>
        )}

        <div className="flex gap-3 mt-4">
          <button
            onClick={() => { onSave(selected, remember); onClose(); }}
            className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium transition-colors"
          >
            שמור
          </button>
          <button
            onClick={onClose}
            className="flex-1 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg font-medium transition-colors"
          >
            ביטול
          </button>
        </div>
      </div>
    </div>
  );
}
