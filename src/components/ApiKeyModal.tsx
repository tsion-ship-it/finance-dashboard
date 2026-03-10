import { useState } from 'react';
import { X, Key } from 'lucide-react';
import { getApiKey, setApiKey } from '../utils/aiCategorize';

interface ApiKeyModalProps {
  onClose: () => void;
  onSaved: () => void;
}

export default function ApiKeyModal({ onClose, onSaved }: ApiKeyModalProps) {
  const [key, setKey] = useState(getApiKey());

  const handleSave = () => {
    setApiKey(key.trim());
    onSaved();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-slate-800 border border-slate-700 rounded-xl p-6 w-full max-w-md mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Key className="w-5 h-5 text-blue-400" />
            Claude API Key
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-slate-400 text-sm mb-4">
          המפתח נשמר רק בדפדפן שלך (localStorage) ונשלח ישירות ל-Anthropic בלבד.
        </p>

        <input
          type="password"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          placeholder="sk-ant-..."
          className="w-full bg-slate-700 border border-slate-600 rounded-lg py-3 px-4 text-sm
                     focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
          dir="ltr"
        />

        <div className="flex gap-3 mt-4">
          <button
            onClick={handleSave}
            disabled={!key.trim()}
            className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:text-slate-500
                       rounded-lg font-medium transition-colors"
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
