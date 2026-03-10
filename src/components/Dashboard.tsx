import { DashboardData } from '../types';
import SummaryCards from './SummaryCards';
import CategoryPieChart from './CategoryPieChart';
import CategoryBreakdown from './CategoryBreakdown';
import IncomeVsExpenses from './IncomeVsExpenses';
import TransactionList from './TransactionList';

interface DashboardProps {
  data: DashboardData;
  onCategoryChange: (id: string, newCategory: string, remember: boolean) => void;
}

export default function Dashboard({ data, onCategoryChange }: DashboardProps) {
  return (
    <div className="space-y-6">
      <SummaryCards
        totalIncome={data.totalIncome}
        totalExpenses={data.totalExpenses}
        balance={data.balance}
        topCategory={data.topCategory}
        transactions={data.transactions}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CategoryPieChart data={data.categorySummaries} />
        <CategoryBreakdown data={data.categorySummaries} totalExpenses={data.totalExpenses} />
      </div>

      <IncomeVsExpenses data={data.monthlySummaries} />

      <TransactionList
        transactions={data.transactions}
        onCategoryChange={onCategoryChange}
      />
    </div>
  );
}
