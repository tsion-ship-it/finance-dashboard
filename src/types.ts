export interface Transaction {
  id: string;
  date: Date;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  source: 'credit' | 'bank';
  originalCategory?: string;
  merchant?: string;
  cardNumber?: string;
}

export interface CategoryMerchant {
  name: string;
  total: number;
  count: number;
}

export interface CategorySummary {
  category: string;
  total: number;
  count: number;
  color: string;
  merchants: CategoryMerchant[];
}

export interface MonthlySummary {
  month: string;
  income: number;
  expenses: number;
}

export interface MerchantSummary {
  merchant: string;
  total: number;
  count: number;
}

export interface DashboardData {
  transactions: Transaction[];
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  categorySummaries: CategorySummary[];
  monthlySummaries: MonthlySummary[];
  topMerchants: MerchantSummary[];
  topCategory: string;
  dateRange: string;
}
