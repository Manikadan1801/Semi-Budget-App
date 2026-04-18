import React, { useState, useEffect } from 'react';
import { 
  X, 
  Save, 
  ShoppingCart,
  Car,
  Utensils,
  Zap,
  ShoppingBag,
  HeartPulse,
  Gamepad2,
  MoreHorizontal,
  ChevronLeft,
  Target,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';
import { CATEGORIES, BudgetGoal } from '@/src/types';
import { db, handleFirestoreError, OperationType } from '@/src/firebase';
import { collection, doc, setDoc } from 'firebase/firestore';
import { User } from 'firebase/auth';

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

interface BudgetSettingsProps {
  user: User;
  budgetGoals: BudgetGoal[];
  onBack: () => void;
}

export default function BudgetSettings({ user, budgetGoals, onBack }: BudgetSettingsProps) {
  const [goals, setGoals] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'manage' | 'analysis'>('manage');

  useEffect(() => {
    const initialGoals: Record<string, string> = {};
    CATEGORIES.forEach(cat => {
      const goal = budgetGoals.find(g => g.categoryId === cat.id);
      initialGoals[cat.id] = goal ? goal.goalAmount.toString() : '0';
    });
    setGoals(initialGoals);
  }, [budgetGoals]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const promises = CATEGORIES.map(cat => {
        const goalAmount = parseFloat(goals[cat.id] || '0');
        const budgetId = cat.id; 
        const budgetRef = doc(db, `users/${user.uid}/budgetGoals`, budgetId);
        
        return setDoc(budgetRef, {
          categoryId: cat.id,
          goalAmount,
          userId: user.uid,
          updatedAt: new Date().toISOString(),
          createdAt: budgetGoals.find(g => g.categoryId === cat.id)?.createdAt || new Date().toISOString()
        }, { merge: true });
      });

      await Promise.all(promises);
      onBack();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}/budgetGoals`);
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (id: string, value: string) => {
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setGoals(prev => ({ ...prev, [id]: value }));
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-surface">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-surface/80 backdrop-blur-md px-6 py-4">
        <div className="container max-w-4xl mx-auto flex items-center justify-between">
          <button 
            onClick={onBack}
            className="p-2 transition-colors rounded-full text-on-surface-variant hover:bg-surface-container-high"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div className="text-center">
            <h1 className="text-xl md:text-2xl font-bold tracking-tight font-headline text-primary">Budget Goals</h1>
            <p className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold">Monthly Limits</p>
          </div>
          <button 
            onClick={handleSave}
            disabled={saving}
            className={cn(
               "flex items-center gap-2 px-4 py-2 font-bold font-headline rounded-xl transition-all",
               saving ? "opacity-50 cursor-not-allowed" : "text-primary hover:bg-primary/10"
            )}
          >
            {saving ? '...' : (
              <>
                <Save className="w-5 h-5" />
                <span className="hidden sm:inline">SAVE</span>
              </>
            )}
          </button>
        </div>
      </header>

      <main className="container flex-grow max-w-4xl px-6 mx-auto pt-8 pb-32">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Intro Section */}
          <div className="space-y-6">
            <div className="space-y-2">
              <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-widest">
                Account Settings
              </span>
              <h2 className="text-4xl font-extrabold font-headline text-on-surface tracking-tighter">
                Define your <br />
                <span className="text-primary italic">Financial Guardrails</span>
              </h2>
              <p className="text-on-surface-variant font-body text-lg leading-relaxed">
                Set realistic monthly limits for each category. We'll help you stay on track and notify you when you're approaching your limit.
              </p>
            </div>

            <div className="p-8 rounded-[2rem] bg-surface-container-low border border-outline-variant/20 space-y-4">
              <div className="flex items-center gap-3 text-secondary">
                <Target className="w-6 h-6" />
                <h3 className="font-bold font-headline text-xl">Current Target</h3>
              </div>
              <p className="text-4xl font-extrabold font-headline text-on-surface">
                ₹{(Object.values(goals).reduce((acc: number, val: string) => acc + (parseFloat(val) || 0), 0) as number).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              <p className="text-sm font-label text-on-surface-variant">Total monthly spending limit across all categories.</p>
            </div>
          </div>

          {/* Goal Inputs */}
          <div className="space-y-4">
            {CATEGORIES.map((cat, index) => (
              <motion.div 
                key={cat.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="group flex items-center justify-between p-4 rounded-2xl bg-surface-container-lowest border border-outline-variant/10 hover:border-primary/30 transition-all hover:shadow-md"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 flex items-center justify-center rounded-2xl bg-surface-container-high text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                    {React.createElement(ICON_MAP[cat.icon], { className: "w-6 h-6" })}
                  </div>
                  <div>
                    <p className="text-xs font-bold font-headline text-on-surface">{cat.name}</p>
                    <p className="text-[10px] uppercase tracking-widest text-on-surface-variant font-label">Category</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xl font-bold font-headline text-on-surface-variant opacity-50">₹</span>
                  <input 
                    type="text"
                    value={goals[cat.id] || ''}
                    onChange={(e) => handleInputChange(cat.id, e.target.value)}
                    placeholder="0"
                    className="w-24 bg-transparent border-b border-outline-variant focus:border-primary transition-colors text-right font-headline font-bold text-xl px-2 py-1 outline-none text-on-surface placeholder:text-outline/50"
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </main>

      {/* Bottom Action Area */}
      <div className="fixed bottom-0 left-0 w-full p-6 md:p-8 pointer-events-none bg-gradient-to-t from-surface to-transparent z-20">
        <div className="container max-w-4xl mx-auto flex justify-center">
          <button 
            onClick={handleSave}
            disabled={saving}
            className="flex items-center justify-center gap-3 px-12 h-16 rounded-full font-bold text-xl shadow-2xl transition-all pointer-events-auto bg-primary text-white font-headline active:scale-95 hover:shadow-primary/20 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Updating Goals...' : 'Apply Changes'}
            <ArrowRight className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
}
