import React, { useCallback, useState, useEffect, DragEvent, ChangeEvent } from 'react';
import { CreditCard, Building2, Upload, CheckCircle, Loader2, X, Trash2, Calendar } from 'lucide-react';
import { getSavedMonths, deleteMonth, deleteAllMonths, SavedMonth } from '../utils/storage';

interface FileUploadProps {
  onFilesReady: (creditFile: ArrayBuffer | null, bankFile: ArrayBuffer | null) => void;
  isLoading: boolean;
}

export default function FileUpload({ onFilesReady, isLoading }: FileUploadProps) {
  const [creditFile, setCreditFile] = useState<{ name: string; data: ArrayBuffer } | null>(null);
  const [bankFile, setBankFile] = useState<{ name: string; data: ArrayBuffer } | null>(null);
  const [dragOverCredit, setDragOverCredit] = useState(false);
  const [dragOverBank, setDragOverBank] = useState(false);
  const [savedMonths, setSavedMonths] = useState<SavedMonth[]>([]);

  useEffect(() => {
    setSavedMonths(getSavedMonths());
  }, []);

  const readFile = useCallback((file: File): Promise<ArrayBuffer> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as ArrayBuffer);
      reader.onerror = reject;
      reader.readAsArrayBuffer(file);
    });
  }, []);

  const handleFileDrop = useCallback(
    async (e: DragEvent<HTMLDivElement>, type: 'credit' | 'bank') => {
      e.preventDefault();
      if (type === 'credit') setDragOverCredit(false);
      else setDragOverBank(false);

      const file = e.dataTransfer.files[0];
      if (!file) return;
      const data = await readFile(file);
      if (type === 'credit') setCreditFile({ name: file.name, data });
      else setBankFile({ name: file.name, data });
    },
    [readFile]
  );

  const handleFileSelect = useCallback(
    async (e: ChangeEvent<HTMLInputElement>, type: 'credit' | 'bank') => {
      const file = e.target.files?.[0];
      if (!file) return;
      const data = await readFile(file);
      if (type === 'credit') setCreditFile({ name: file.name, data });
      else setBankFile({ name: file.name, data });
    },
    [readFile]
  );

  const handleAnalyze = () => {
    if (!creditFile && !bankFile) return;
    onFilesReady(creditFile?.data || null, bankFile?.data || null);
  };

  const handleDeleteMonth = (monthKey: string) => {
    deleteMonth(monthKey);
    setSavedMonths(getSavedMonths());
  };

  const handleClearAll = () => {
    deleteAllMonths();
    setSavedMonths([]);
  };

  return (
    <div className="space-y-6">
      {/* Saved months display */}
      {savedMonths.length > 0 && (
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-sm text-slate-300 font-medium">
              <Calendar className="w-4 h-4" />
              נתונים שמורים
            </div>
            <button
              onClick={handleClearAll}
              className="flex items-center gap-1 text-xs text-red-400 hover:text-red-300 transition-colors"
            >
              <Trash2 className="w-3 h-3" />
              מחק הכל
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {savedMonths.map((m) => (
              <span
                key={m.key}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-700/60 border border-slate-600
                           rounded-full text-sm text-slate-200"
              >
                {m.label} ({m.count})
                <button
                  onClick={() => handleDeleteMonth(m.key)}
                  className="text-slate-400 hover:text-red-400 transition-colors"
                  title={`מחק ${m.label}`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Upload zones */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Credit Card Upload */}
        <div
          className={`drop-zone ${dragOverCredit ? 'dragover' : ''} ${creditFile ? 'has-file' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDragOverCredit(true); }}
          onDragLeave={() => setDragOverCredit(false)}
          onDrop={(e) => handleFileDrop(e, 'credit')}
          onClick={() => document.getElementById('credit-input')?.click()}
        >
          <input
            id="credit-input"
            type="file"
            accept=".xlsx,.xls"
            className="hidden"
            onChange={(e) => handleFileSelect(e, 'credit')}
          />
          <div className="flex flex-col items-center gap-3">
            {creditFile ? (
              <CheckCircle className="w-12 h-12 text-green-500" />
            ) : (
              <CreditCard className="w-12 h-12 text-slate-400" />
            )}
            <div className="text-lg font-medium">
              {creditFile ? creditFile.name : 'כרטיס אשראי'}
            </div>
            <div className="text-sm text-slate-400">
              {creditFile ? 'קובץ נטען בהצלחה' : 'גרור קובץ Excel או לחץ לבחירה'}
            </div>
          </div>
        </div>

        {/* Bank Account Upload */}
        <div
          className={`drop-zone ${dragOverBank ? 'dragover' : ''} ${bankFile ? 'has-file' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDragOverBank(true); }}
          onDragLeave={() => setDragOverBank(false)}
          onDrop={(e) => handleFileDrop(e, 'bank')}
          onClick={() => document.getElementById('bank-input')?.click()}
        >
          <input
            id="bank-input"
            type="file"
            accept=".xlsx,.xls"
            className="hidden"
            onChange={(e) => handleFileSelect(e, 'bank')}
          />
          <div className="flex flex-col items-center gap-3">
            {bankFile ? (
              <CheckCircle className="w-12 h-12 text-green-500" />
            ) : (
              <Building2 className="w-12 h-12 text-slate-400" />
            )}
            <div className="text-lg font-medium">
              {bankFile ? bankFile.name : 'עובר ושב'}
            </div>
            <div className="text-sm text-slate-400">
              {bankFile ? 'קובץ נטען בהצלחה' : 'גרור קובץ Excel או לחץ לבחירה'}
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-center">
        <button
          onClick={handleAnalyze}
          disabled={(!creditFile && !bankFile) || isLoading}
          className="px-8 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:text-slate-500
                     text-white font-bold text-lg rounded-xl transition-colors duration-200
                     flex items-center gap-2"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              מנתח...
            </>
          ) : (
            <>
              <Upload className="w-5 h-5" />
              {savedMonths.length > 0 ? 'העלה ומזג' : 'נתח'}
            </>
          )}
        </button>
      </div>
    </div>
  );
}
