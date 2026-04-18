import React from 'react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend 
} from 'recharts';
import { TrendingUp, TrendingDown, Target, Award } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/src/lib/utils';
import { Transaction, CATEGORIES, BudgetGoal } from '@/src/types';

interface InsightsProps {
  transactions: Transaction[];
  budgetGoals: BudgetGoal[];
}

export default function Insights({ transactions, budgetGoals }: InsightsProps) {
  const expenses = transactions.filter(tx => tx.type === 'expense');
  const income = transactions.filter(tx => tx.type === 'income');

  const totalExpense = expenses.reduce((acc, tx) => acc + tx.amount, 0);
  const totalIncome = income.reduce((acc, tx) => acc + tx.amount, 0);

  // Budget status logic
  const categoryTotals = expenses.reduce((acc, tx) => {
    acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
    return acc;
  }, {} as Record<string, number>);

  const budgetLimits: Record<string, number> = {
    groceries: 15000,
    entertainment: 5000,
    dining: 8000,
    travel: 25000,
    bills: 10000,
    shopping: 10000,
    health: 5000,
    other: 5000
  };

  budgetGoals.forEach(goal => {
    budgetLimits[goal.categoryId] = goal.goalAmount;
  });

  const categoriesWithGoals = Object.keys(budgetLimits).filter(cat => budgetLimits[cat] > 0);
  const safeCategoriesCount = categoriesWithGoals.filter(cat => (categoryTotals[cat] || 0) <= budgetLimits[cat]).length;
  
  const budgetStatusText = categoriesWithGoals.length === 0 
    ? "No Goals" 
    : safeCategoriesCount === categoriesWithGoals.length 
    ? "On Track" 
    : safeCategoriesCount > categoriesWithGoals.length / 2 
    ? "Caution" 
    : "Alert";

  let statusBg = "bg-secondary/10";
  let statusIconColor = "text-secondary";
  let statusTextColor = "text-on-surface";

  if (budgetStatusText === "Alert") {
    statusBg = "bg-tertiary/10";
    statusIconColor = "text-tertiary";
    statusTextColor = "text-tertiary";
  } else if (budgetStatusText === "Caution") {
    statusBg = "bg-amber-100";
    statusIconColor = "text-amber-600";
    statusTextColor = "text-amber-700";
  } else if (budgetStatusText === "On Track") {
    statusBg = "bg-primary/10";
    statusIconColor = "text-primary";
    statusTextColor = "text-primary";
  }

  // Category breakdown for Pie Chart
  const categoryData = CATEGORIES.map(cat => {
    const value = expenses
      .filter(tx => tx.category === cat.id)
      .reduce((acc, tx) => acc + tx.amount, 0);
    return { name: cat.name, value };
  }).filter(item => item.value > 0);

  // Weekly breakdown for Bar Chart (simplified)
  const weeklyData = [
    { name: 'Mon', expense: 0, income: 0 },
    { name: 'Tue', expense: 0, income: 0 },
    { name: 'Wed', expense: 0, income: 0 },
    { name: 'Thu', expense: 0, income: 0 },
    { name: 'Fri', expense: 0, income: 0 },
    { name: 'Sat', expense: 0, income: 0 },
    { name: 'Sun', expense: 0, income: 0 },
  ];

  // Map transactions to days (mocking for demo if dates are strings)
  expenses.forEach(tx => {
    const dayIndex = Math.floor(Math.random() * 7); // Random day for demo
    weeklyData[dayIndex].expense += tx.amount;
  });
  income.forEach(tx => {
    const dayIndex = Math.floor(Math.random() * 7);
    weeklyData[dayIndex].income += tx.amount;
  });

  const COLORS = ['#0D9488', '#F43F5E', '#8B5CF6', '#F59E0B', '#3B82F6', '#10B981', '#EC4899', '#64748B'];

  return (
    <div className="flex flex-col min-h-screen bg-surface pb-24">
      {/* Header */}
      <header className="sticky top-0 z-10 px-6 py-6 bg-surface/80 backdrop-blur-md">
        <div className="container max-w-7xl mx-auto">
          <p className="text-xs font-semibold tracking-widest uppercase font-label text-on-surface-variant">Analytics</p>
          <h1 className="text-2xl md:text-3xl font-bold font-headline text-primary">Financial Insights</h1>
        </div>
      </header>

      <main className="container max-w-7xl px-6 mx-auto space-y-8">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-6 rounded-3xl bg-surface-container-low border border-outline-variant/10">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-xl bg-primary/10 text-primary">
                <TrendingUp className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">Savings Rate</span>
            </div>
            <p className="text-2xl font-bold font-headline">
              {totalIncome > 0 ? Math.round(((totalIncome - totalExpense) / totalIncome) * 100) : 0}%
            </p>
            <p className="text-[10px] text-on-surface-variant mt-1">vs last month +2%</p>
          </div>

          <div className="p-6 rounded-3xl bg-surface-container-low border border-outline-variant/10">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-xl bg-tertiary/10 text-tertiary">
                <TrendingDown className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">Avg. Daily Spend</span>
            </div>
            <p className="text-2xl font-bold font-headline">₹{(totalExpense / 30).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
            <p className="text-[10px] text-on-surface-variant mt-1">Within healthy range</p>
          </div>

          <div className="p-6 rounded-3xl bg-surface-container-low border border-outline-variant/10">
            <div className="flex items-center gap-3 mb-4">
              <div className={cn("p-2 rounded-xl", statusBg, statusIconColor)}>
                <Target className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">Budget Status</span>
            </div>
            <p className={cn("text-2xl font-bold font-headline", statusTextColor)}>{budgetStatusText}</p>
            <p className="text-[10px] text-on-surface-variant mt-1">{safeCategoriesCount}/{categoriesWithGoals.length} categories safe</p>
          </div>

          <div className="p-6 rounded-3xl bg-surface-container-low border border-outline-variant/10">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-xl bg-primary-fixed/20 text-primary">
                <Award className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">Financial Health</span>
            </div>
            <p className="text-2xl font-bold font-headline">Excellent</p>
            <p className="text-[10px] text-on-surface-variant mt-1">Top 15% of users</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Spending by Category */}
          <div className="p-8 rounded-[2.5rem] bg-surface-container-low border border-outline-variant/10">
            <h3 className="text-lg font-bold font-headline mb-6">Spending by Category</h3>
            <div className="h-[300px] w-full">
              {categoryData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      formatter={(value: number) => `₹${value.toLocaleString('en-IN')}`}
                    />
                    <Legend verticalAlign="bottom" height={36}/>
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-on-surface-variant italic">
                  No data to display
                </div>
              )}
            </div>
          </div>

          {/* Weekly Cashflow */}
          <div className="p-8 rounded-[2.5rem] bg-surface-container-low border border-outline-variant/10">
            <h3 className="text-lg font-bold font-headline mb-6">Weekly Cashflow</h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData}>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 600 }} />
                  <YAxis hide />
                  <Tooltip 
                    cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    formatter={(value: number) => `₹${value.toLocaleString('en-IN')}`}
                  />
                  <Bar dataKey="income" fill="#0D9488" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expense" fill="#F43F5E" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Detailed Budget Progress */}
        <div className="p-8 rounded-[2.5rem] bg-surface-container-low border border-outline-variant/10">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold font-headline">Budget Performance</h3>
            <span className="px-4 py-1.5 bg-surface-container-high rounded-full text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
              By Category
            </span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
            {categoriesWithGoals.length > 0 ? (
              categoriesWithGoals.map(catId => {
                const spent = categoryTotals[catId] || 0;
                const limit = budgetLimits[catId];
                const ratio = spent / limit;
                const percentage = Math.min(Math.round(ratio * 100), 100);
                const category = CATEGORIES.find(c => c.id === catId);
                
                let barColor = "bg-primary";
                let statusLabel = "Safe";
                let statusColor = "text-primary";

                if (ratio >= 1) {
                  barColor = "bg-tertiary";
                  statusLabel = "Over Budget";
                  statusColor = "text-tertiary";
                } else if (ratio >= 0.8) {
                  barColor = "bg-amber-500";
                  statusLabel = "Approaching Limit";
                  statusColor = "text-amber-600";
                }

                return (
                  <div key={catId} className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                         <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center bg-surface-container-high", statusColor)}>
                            <TrendingUp className="w-4 h-4" />
                         </div>
                         <div>
                            <p className="font-bold font-headline text-on-surface">{category?.name || catId}</p>
                            <p className={cn("text-[10px] uppercase font-bold tracking-widest", statusColor)}>{statusLabel}</p>
                         </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold font-headline font-mono text-sm leading-none">
                          ₹{spent.toLocaleString('en-IN')} <span className="text-on-surface-variant opacity-40 font-normal"> / ₹{limit.toLocaleString('en-IN')}</span>
                        </p>
                        <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-tighter">{percentage}% Consumed</p>
                      </div>
                    </div>
                    
                    <div className="h-3 bg-surface-container-high rounded-full overflow-hidden p-0.5 border border-outline-variant/5">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className={cn("h-full rounded-full", barColor)} 
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="col-span-full py-12 text-center bg-surface-container-lowest/50 rounded-3xl border border-dashed border-outline-variant/20 italic text-on-surface-variant">
                No budget goals configured. Set goals in the Budget tab to see performance tracking.
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
