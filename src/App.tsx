import { useState, useCallback, useEffect } from 'react';
import { FileDown, BarChart3, Sparkles, Settings } from 'lucide-react';
import FileUpload from './components/FileUpload';
import Dashboard from './components/Dashboard';
import ApiKeyModal from './components/ApiKeyModal';
import AiReviewModal from './components/AiReviewModal';
import { parseCreditCardFile } from './parsers/creditCardParser';
import { parseBankAccountFile } from './parsers/bankAccountParser';
import { CATEGORY_COLORS, saveLearnedRule } from './utils/categorize';
import { getMonthKey, formatMonthKey } from './utils/dateUtils';
import { exportDashboardToPdf } from './utils/exportPdf';
import { getApiKey, aiCategorizeTransactions, AISuggestion } from './utils/aiCategorize';
import { Transaction, DashboardData } from './types';
import { saveTransactions, loadAllTransactions, mergeTransactions, deleteAllMonths } from './utils/storage';

function computeDashboard(transactions: Transaction[]): DashboardData {
  const expenses = transactions.filter((t) => t.type === 'expense');
  const incomes = transactions.filter((t) => t.type === 'income');

  const totalIncome = incomes.reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = expenses.reduce((sum, t) => sum + t.amount, 0);
  const balance = totalIncome - totalExpenses;

  // Category summaries with merchant breakdown (expenses only, exclude "הכנסה")
  const categoryMap = new Map<string, { total: number; count: number; merchants: Map<string, { total: number; count: number }> }>();
  for (const tx of expenses) {
    if (tx.category === 'הכנסה') continue;
    const existing = categoryMap.get(tx.category) || { total: 0, count: 0, merchants: new Map() };
    existing.total += tx.amount;
    existing.count += 1;
    const merchantName = tx.merchant || tx.description;
    const merchantData = existing.merchants.get(merchantName) || { total: 0, count: 0 };
    merchantData.total += tx.amount;
    merchantData.count += 1;
    existing.merchants.set(merchantName, merchantData);
    categoryMap.set(tx.category, existing);
  }
  const categorySummaries = Array.from(categoryMap.entries())
    .map(([category, { total, count, merchants }]) => ({
      category,
      total,
      count,
      color: CATEGORY_COLORS[category] || '#94a3b8',
      merchants: Array.from(merchants.entries())
        .map(([name, data]) => ({ name, ...data }))
        .sort((a, b) => b.total - a.total),
    }))
    .sort((a, b) => b.total - a.total);

  const monthlyMap = new Map<string, { income: number; expenses: number }>();
  for (const tx of transactions) {
    const key = getMonthKey(tx.date);
    const existing = monthlyMap.get(key) || { income: 0, expenses: 0 };
    if (tx.type === 'income') existing.income += tx.amount;
    else existing.expenses += tx.amount;
    monthlyMap.set(key, existing);
  }
  const monthlySummaries = Array.from(monthlyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, { income, expenses }]) => ({
      month: formatMonthKey(key),
      income,
      expenses,
    }));

  const merchantMap = new Map<string, { total: number; count: number }>();
  for (const tx of expenses) {
    const name = tx.merchant || tx.description;
    const existing = merchantMap.get(name) || { total: 0, count: 0 };
    existing.total += tx.amount;
    existing.count += 1;
    merchantMap.set(name, existing);
  }
  const topMerchants = Array.from(merchantMap.entries())
    .map(([merchant, { total, count }]) => ({ merchant, total, count }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 10);

  const topCategory = categorySummaries.length > 0 ? categorySummaries[0].category : 'אין נתונים';

  // Date range
  const validDates = transactions
    .map((t) => t.date)
    .filter((d) => d instanceof Date && !isNaN(d.getTime()) && d.getFullYear() >= 2000);
  let dateRange = '';
  if (validDates.length > 0) {
    const sorted = validDates.sort((a, b) => a.getTime() - b.getTime());
    const from = sorted[0].toLocaleDateString('he-IL', { month: 'long', year: 'numeric' });
    const to = sorted[sorted.length - 1].toLocaleDateString('he-IL', { month: 'long', year: 'numeric' });
    dateRange = from === to ? from : `${from} – ${to}`;
  }

  return {
    transactions,
    totalIncome,
    totalExpenses,
    balance,
    categorySummaries,
    monthlySummaries,
    topMerchants,
    topCategory,
    dateRange,
  };
}

export default function App() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [aiProgress, setAiProgress] = useState<{ done: number; total: number } | null>(null);
  const [aiStatus, setAiStatus] = useState<string | null>(null);
  const [aiSuggestions, setAiSuggestions] = useState<AISuggestion[] | null>(null);

  // Load saved transactions on mount
  useEffect(() => {
    const saved = loadAllTransactions();
    if (saved.length > 0) {
      setDashboardData(computeDashboard(saved));
    }
  }, []);

  const handleFilesReady = useCallback(
    async (creditFile: ArrayBuffer | null, bankFile: ArrayBuffer | null) => {
      setIsLoading(true);
      setError(null);

      try {
        let newTransactions: Transaction[] = [];

        if (creditFile) {
          const creditTransactions = parseCreditCardFile(creditFile);
          newTransactions = [...newTransactions, ...creditTransactions];
        }

        if (bankFile) {
          const bankTransactions = parseBankAccountFile(bankFile);
          newTransactions = [...newTransactions, ...bankTransactions];
        }

        if (newTransactions.length === 0) {
          setError('לא נמצאו עסקאות בקבצים שהועלו. ודא שהקבצים בפורמט הנכון.');
          setIsLoading(false);
          return;
        }

        // Merge with existing saved transactions
        const existing = loadAllTransactions();
        const merged = mergeTransactions(existing, newTransactions);
        saveTransactions(merged);
        setDashboardData(computeDashboard(merged));
        setShowUpload(false);
      } catch (err) {
        console.error('Error parsing files:', err);
        setError('שגיאה בניתוח הקבצים. ודא שהקבצים בפורמט Excel תקין.');
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const handleCategoryChange = useCallback(
    (id: string, newCategory: string, remember: boolean) => {
      if (!dashboardData) return;

      const changedTx = dashboardData.transactions.find((t) => t.id === id);
      let updatedTransactions: Transaction[];

      if (remember && changedTx) {
        saveLearnedRule(changedTx.description, newCategory);

        const merchantUpper = changedTx.description.toUpperCase().trim();
        updatedTransactions = dashboardData.transactions.map((t) => {
          if (t.id === id) return { ...t, category: newCategory };
          if (t.description.toUpperCase().trim() === merchantUpper) {
            return { ...t, category: newCategory };
          }
          return t;
        });
      } else {
        updatedTransactions = dashboardData.transactions.map((t) =>
          t.id === id ? { ...t, category: newCategory } : t
        );
      }

      saveTransactions(updatedTransactions);
      setDashboardData(computeDashboard(updatedTransactions));
    },
    [dashboardData]
  );

  const handleAiCategorize = useCallback(async () => {
    if (!dashboardData) return;

    const apiKey = getApiKey();
    if (!apiKey) {
      setShowApiKeyModal(true);
      return;
    }

    // Count "אחר" transactions
    const uncategorized = dashboardData.transactions.filter(
      (t) => t.type === 'expense' && t.category === 'אחר'
    );
    if (uncategorized.length === 0) {
      setAiStatus('אין עסקאות בקטגוריית "אחר" לניתוח');
      setTimeout(() => setAiStatus(null), 3000);
      return;
    }

    setAiProgress({ done: 0, total: uncategorized.length });
    setAiStatus(`מנתח ${uncategorized.length} עסקאות לא משויכות...`);
    setError(null);

    try {
      const results = await aiCategorizeTransactions(
        dashboardData.transactions,
        (done, total) => {
          setAiProgress({ done, total });
          setAiStatus(`מנתח עסקאות... ${done}/${total}`);
        },
      );

      setAiProgress(null);
      setAiStatus(null);

      if (results.length === 0) {
        setAiStatus('ה-AI לא הצליח לשייך עסקאות נוספות');
        setTimeout(() => setAiStatus(null), 3000);
        return;
      }

      // Show review modal
      setAiSuggestions(results);
    } catch (err: any) {
      console.error('AI categorization error:', err);
      setError(`שגיאה בשיוך AI: ${err.message}`);
      setAiProgress(null);
      setAiStatus(null);
    }
  }, [dashboardData]);

  const handleAiConfirm = useCallback(
    (approved: AISuggestion[]) => {
      if (!dashboardData || approved.length === 0) {
        setAiSuggestions(null);
        return;
      }

      const aiMap = new Map(approved.map((r) => [r.id, r.newCategory]));

      const updatedTransactions = dashboardData.transactions.map((t) => {
        const newCat = aiMap.get(t.id);
        if (newCat) return { ...t, category: newCat };
        return t;
      });

      saveTransactions(updatedTransactions);
      setDashboardData(computeDashboard(updatedTransactions));
      setAiSuggestions(null);
      setAiStatus(`אושרו ${approved.length} שינויים`);
      setTimeout(() => setAiStatus(null), 3000);
    },
    [dashboardData]
  );

  const handleExportPdf = async () => {
    try {
      await exportDashboardToPdf();
    } catch (err) {
      console.error('PDF export error:', err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      <header className="bg-slate-800 border-b border-slate-700 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BarChart3 className="w-8 h-8 text-blue-500" />
            <h1 className="text-2xl font-bold">ניתוח פיננסי</h1>
          </div>
          <div className="flex items-center gap-2">
            {dashboardData && (
              <>
                <button
                  onClick={handleAiCategorize}
                  disabled={!!aiProgress}
                  className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700
                             disabled:bg-purple-800 disabled:text-purple-400
                             rounded-lg transition-colors text-sm font-medium"
                >
                  <Sparkles className={`w-4 h-4 ${aiProgress ? 'animate-spin' : ''}`} />
                  {aiProgress ? `${aiProgress.done}/${aiProgress.total}` : 'שיוך AI'}
                </button>
                <button
                  onClick={handleExportPdf}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600
                             rounded-lg transition-colors text-sm"
                >
                  <FileDown className="w-4 h-4" />
                  PDF
                </button>
              </>
            )}
            <button
              onClick={() => setShowApiKeyModal(true)}
              className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-700 transition-colors"
              title="הגדרות API Key"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {(!dashboardData || showUpload) && (
          <div className="mb-8">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold mb-2">ניהול הכספים שלך</h2>
              <p className="text-slate-400">
                {dashboardData
                  ? 'העלה קבצים נוספים למיזוג עם הנתונים הקיימים'
                  : 'העלה את קבצי האקסל מהבנק וכרטיס האשראי וקבל ניתוח מפורט'}
              </p>
            </div>
            <FileUpload onFilesReady={handleFilesReady} isLoading={isLoading} />
            {dashboardData && (
              <div className="flex justify-center mt-4">
                <button
                  onClick={() => setShowUpload(false)}
                  className="text-sm text-slate-400 hover:text-white transition-colors"
                >
                  חזרה לדשבורד
                </button>
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-4 mb-6 text-center">
            {error}
          </div>
        )}

        {aiStatus && (
          <div className="bg-purple-500/10 border border-purple-500/30 text-purple-300 rounded-xl p-4 mb-6 text-center
                          flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4" />
            {aiStatus}
            {aiProgress && (
              <div className="w-32 h-2 bg-slate-700 rounded-full overflow-hidden mr-2">
                <div
                  className="h-full bg-purple-500 rounded-full transition-all duration-300"
                  style={{ width: `${aiProgress.total > 0 ? (aiProgress.done / aiProgress.total) * 100 : 0}%` }}
                />
              </div>
            )}
          </div>
        )}

        {dashboardData && (
          <div id="dashboard">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold">
                  סה״כ {dashboardData.transactions.length} עסקאות
                </h2>
                {dashboardData.dateRange && (
                  <p className="text-sm text-slate-400 mt-1">{dashboardData.dateRange}</p>
                )}
              </div>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setShowUpload(true)}
                  className="text-sm text-slate-400 hover:text-white transition-colors"
                >
                  העלאת קבצים נוספים
                </button>
                <button
                  onClick={() => {
                    deleteAllMonths();
                    setDashboardData(null);
                    setShowUpload(false);
                  }}
                  className="text-sm text-red-400 hover:text-red-300 transition-colors"
                >
                  מחק נתונים
                </button>
              </div>
            </div>
            <Dashboard data={dashboardData} onCategoryChange={handleCategoryChange} />
          </div>
        )}
      </main>

      {showApiKeyModal && (
        <ApiKeyModal
          onClose={() => setShowApiKeyModal(false)}
          onSaved={() => {
            if (dashboardData) handleAiCategorize();
          }}
        />
      )}

      {aiSuggestions && (
        <AiReviewModal
          suggestions={aiSuggestions}
          onConfirm={handleAiConfirm}
          onClose={() => setAiSuggestions(null)}
        />
      )}
    </div>
  );
}
