import React from 'react';
import { 
  Plus, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Search, 
  Filter,
  ShoppingCart,
  Car,
  Utensils,
  Zap,
  ShoppingBag,
  HeartPulse,
  Gamepad2,
  MoreHorizontal,
  Target
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { Transaction, CATEGORIES, BudgetGoal } from '@/src/types';

const ICON_MAP: Record<string, any> = {
  ShoppingCart,
  Car,
  Utensils,
  Zap,
  ShoppingBag,
  HeartPulse,
  Gamepad2,
  MoreHorizontal
};

import { User } from 'firebase/auth';

interface DashboardProps {
  transactions: Transaction[];
  budgetGoals: BudgetGoal[];
  onAddTransaction: () => void;
  user: User;
  onLogout: () => void;
}

export default function Dashboard({ transactions, budgetGoals, onAddTransaction, user, onLogout }: DashboardProps) {
  const totalIncome = transactions
    .filter(tx => tx.type === 'income')
    .reduce((acc, tx) => acc + tx.amount, 0);

  const totalExpense = transactions
    .filter(tx => tx.type === 'expense')
    .reduce((acc, tx) => acc + tx.amount, 0);

  const balance = totalIncome - totalExpense;

  // Calculate budget progress for categories
  const categoryTotals = transactions
    .filter(tx => tx.type === 'expense')
    .reduce((acc, tx) => {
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

  // Override with user-defined goals
  budgetGoals.forEach(goal => {
    budgetLimits[goal.categoryId] = goal.goalAmount;
  });

  return (
    <div className="flex flex-col min-h-screen bg-surface">
      {/* Header */}
      <header className="sticky top-0 z-10 px-6 py-6 bg-surface/80 backdrop-blur-md">
        <div className="container max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold tracking-widest uppercase font-label text-on-surface-variant">Welcome back</p>
            <h1 className="text-2xl md:text-3xl font-bold font-headline text-primary">Semi</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:block text-right">
              <p className="text-sm font-bold font-headline text-on-surface">{user.displayName || user.email}</p>
              <button 
                onClick={onLogout}
                className="text-[10px] uppercase tracking-widest text-tertiary font-bold hover:underline"
              >
                Sign Out
              </button>
            </div>
            {user.photoURL ? (
              <img 
                src={user.photoURL} 
                alt="Profile" 
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full border border-outline-variant/20 shadow-sm"
              />
            ) : (
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-high border border-outline-variant/20">
                <span className="text-sm font-bold text-primary">
                  {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                </span>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="container flex-grow max-w-7xl px-6 mx-auto pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Balance & Stats */}
          <div className="lg:col-span-5 space-y-8">
            {/* Balance Card */}
            <div className="p-8 overflow-hidden shadow-2xl rounded-[2rem] bg-gradient-to-br from-primary to-primary-container text-white relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-3xl" />
              <p className="mb-1 text-xs font-semibold tracking-widest uppercase opacity-80 font-label">Total Balance</p>
              <h2 className="mb-8 text-4xl md:text-5xl font-extrabold font-headline">
                {balance < 0 ? '-' : ''}₹{Math.abs(balance).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </h2>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex items-center justify-center w-7 h-7 rounded-full bg-primary-fixed text-primary">
                      <ArrowDownLeft className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider opacity-80">Income</span>
                  </div>
                  <p className="text-xl font-bold font-headline">₹{totalIncome.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                </div>
                <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex items-center justify-center w-7 h-7 rounded-full bg-tertiary-fixed text-tertiary">
                      <ArrowUpRight className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider opacity-80">Expense</span>
                  </div>
                  <p className="text-xl font-bold font-headline">₹{totalExpense.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                </div>
              </div>
            </div>

            {/* Quick Stats / Budget Progress (Desktop Only or Responsive) */}
            <div className="hidden lg:block p-6 rounded-3xl bg-surface-container-low border border-outline-variant/10">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-sm font-bold font-headline">Monthly Budget</h4>
                <div className="flex items-center gap-1 text-[10px] uppercase tracking-widest font-bold text-primary">
                  <Target className="w-3 h-3" />
                  Live
                </div>
              </div>
              <div className="space-y-4">
                {Object.entries(budgetLimits).filter(([_, limit]) => limit > 0).slice(0, 4).map(([catId, limit]) => {
                  const spent = categoryTotals[catId] || 0;
                  const ratio = spent / limit;
                  const percentage = Math.min(Math.round(ratio * 100), 100);
                  const catName = CATEGORIES.find(c => c.id === catId)?.name || catId;
                  
                  // Color coding logic
                  let barColor = "bg-primary";
                  let textColor = "text-primary";
                  
                  if (ratio >= 1) {
                    barColor = "bg-tertiary";
                    textColor = "text-tertiary";
                  } else if (ratio >= 0.8) {
                    barColor = "bg-amber-500";
                    textColor = "text-amber-600";
                  }

                  return (
                    <div key={catId}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-on-surface-variant font-semibold">{catName}</span>
                        <span className={cn("font-bold", textColor)}>
                          ₹{spent.toLocaleString('en-IN')} / ₹{limit.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="h-2 bg-surface-container-high rounded-full overflow-hidden">
                        <div 
                          className={cn("h-full rounded-full transition-all duration-500", barColor)} 
                          style={{ width: `${percentage}%` }} 
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Transactions */}
          <div className="lg:col-span-7 space-y-6">
            {/* Search & Filter */}
            <div className="flex gap-3">
              <div className="relative flex-grow">
                <Search className="absolute w-4 h-4 -translate-y-1/2 left-4 top-1/2 text-outline" />
                <input 
                  type="text" 
                  placeholder="Search transactions..."
                  className="w-full py-3 pl-12 pr-4 text-sm border rounded-2xl bg-surface-container-low border-outline-variant/20 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                />
              </div>
              <button className="flex items-center justify-center w-12 h-12 border rounded-2xl bg-surface-container-low border-outline-variant/20 text-on-surface-variant hover:bg-surface-container-high transition-colors">
                <Filter className="w-4 h-4" />
              </button>
            </div>

            {/* Transactions List */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold font-headline text-on-surface">Recent Transactions</h3>
                {transactions.length > 0 && (
                  <button className="text-xs font-semibold text-secondary hover:underline">See All</button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-4">
                {transactions.length > 0 ? (
                  transactions.map((tx) => {
                    const category = CATEGORIES.find(c => c.id === tx.category);
                    const Icon = category ? ICON_MAP[category.icon] : MoreHorizontal;
                    
                    return (
                      <div key={tx.id} className="flex items-center justify-between p-4 transition-all border rounded-2xl bg-surface-container-lowest border-outline-variant/10 hover:bg-surface-container-low hover:shadow-md group">
                        <div className="flex items-center gap-4">
                          <div className={cn(
                            "w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110",
                            tx.type === 'income' ? "bg-primary/10 text-primary" : "bg-tertiary/10 text-tertiary"
                          )}>
                            <Icon className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="font-bold font-headline text-on-surface">{category?.name || 'Other'}</p>
                            <p className="text-xs text-on-surface-variant">{tx.date}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className={cn(
                            "font-bold font-headline text-lg",
                            tx.type === 'income' ? "text-primary" : "text-tertiary"
                          )}>
                            {tx.type === 'income' ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </p>
                          <p className="text-[10px] text-on-surface-variant uppercase tracking-wider">{tx.note}</p>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 px-6 text-center bg-surface-container-low/50 rounded-[2.5rem] border border-dashed border-outline-variant/30">
                    <div className="relative mb-8">
                      <div className="absolute inset-0 bg-primary/5 rounded-full blur-3xl scale-150" />
                      <img 
                        src="https://picsum.photos/seed/thinking/800/800" 
                        alt="Person thinking" 
                        referrerPolicy="no-referrer"
                        className="w-48 h-48 md:w-64 md:h-64 object-cover rounded-full shadow-2xl relative z-10 border-4 border-white"
                      />
                    </div>
                    <h4 className="text-2xl font-bold font-headline text-primary mb-2">Your Financial Canvas</h4>
                    <p className="text-on-surface-variant font-medium max-w-xs mb-8">
                      Every great fortune starts with a single entry. Add your first transaction or income to begin.
                    </p>
                    <button 
                      onClick={onAddTransaction}
                      className="flex items-center gap-2 px-8 py-4 bg-primary text-white rounded-full font-bold font-headline shadow-xl hover:shadow-primary/20 active:scale-95 transition-all"
                    >
                      <Plus className="w-5 h-5" />
                      Add Transaction
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
