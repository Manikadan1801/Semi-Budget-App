/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import TransactionEntry from './components/TransactionEntry';
import Dashboard from './components/Dashboard';
import Insights from './components/Insights';
import BudgetSettings from './components/BudgetSettings';
import NewsJournal from './components/NewsJournal';
import { Transaction, BudgetGoal } from './types';
import { LayoutDashboard, PieChart, Plus, LogIn, Target, Newspaper } from 'lucide-react';
import { cn } from './lib/utils';
import { auth, signInWithGoogle, logout } from './firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { collection, query, orderBy, onSnapshot, doc, getDoc, addDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';

export default function App() {
  const [view, setView] = useState<'overview' | 'insights' | 'add' | 'budget' | 'journal'>('overview');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgetGoals, setBudgetGoals] = useState<BudgetGoal[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setTransactions([]);
      return;
    }

    const path = `users/${user.uid}/transactions`;
    const q = query(collection(db, path), orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const txs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Transaction[];
      setTransactions(txs);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (!user) {
      setBudgetGoals([]);
      return;
    }

    const path = `users/${user.uid}/budgetGoals`;
    const q = query(collection(db, path));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const goals = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as BudgetGoal[];
      setBudgetGoals(goals);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });

    return () => unsubscribe();
  }, [user]);

  const handleAddTransaction = async (newTx: Omit<Transaction, 'id' | 'createdAt'>) => {
    if (!user) return;

    const path = `users/${user.uid}/transactions`;
    try {
      const transaction = {
        ...newTx,
        uid: user.uid,
        createdAt: new Date().toISOString(),
      };
      await addDoc(collection(db, path), transaction);
      setView('overview');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-surface p-6 text-center">
        <div className="relative mb-12">
          <div className="absolute inset-0 bg-primary/10 rounded-full blur-3xl scale-150" />
          <img 
            src="https://picsum.photos/seed/finance/800/800" 
            alt="Semi" 
            referrerPolicy="no-referrer"
            className="w-64 h-64 object-cover rounded-[3rem] shadow-2xl relative z-10 border-8 border-white"
          />
        </div>
        <h1 className="text-4xl font-extrabold font-headline text-primary mb-4">Semi</h1>
        <p className="text-on-surface-variant font-medium max-w-sm mb-12 text-lg">
          Master your money with architectural precision. Sign in to start your financial journey.
        </p>
        <button 
          onClick={signInWithGoogle}
          className="flex items-center gap-4 px-10 py-5 bg-white text-on-surface rounded-2xl font-bold font-headline shadow-xl hover:shadow-2xl active:scale-95 transition-all border border-outline-variant/20"
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-6 h-6" />
          Sign in with Google
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface">
      {view === 'overview' && (
        <Dashboard 
          transactions={transactions} 
          budgetGoals={budgetGoals}
          onAddTransaction={() => setView('add')} 
          user={user}
          onLogout={logout}
        />
      )}
      
      {view === 'insights' && (
        <Insights 
          transactions={transactions} 
          budgetGoals={budgetGoals}
        />
      )}

      {view === 'budget' && (
        <BudgetSettings 
          user={user}
          budgetGoals={budgetGoals}
          onBack={() => setView('overview')}
        />
      )}

      {view === 'add' && (
        <TransactionEntry 
          onSave={handleAddTransaction}
          onCancel={() => setView('overview')} 
        />
      )}

      {view === 'journal' && (
        <NewsJournal />
      )}

      {/* Bottom Navigation */}
      {view !== 'add' && view !== 'budget' && (
        <nav className="fixed bottom-0 left-0 w-full bg-surface/80 backdrop-blur-xl border-t border-outline-variant/10 px-6 py-4 z-50">
          <div className="container max-w-lg mx-auto flex items-center justify-between">
            <button 
              onClick={() => setView('overview')}
              className={cn(
                "flex flex-col items-center gap-1 transition-colors",
                view === 'overview' ? "text-primary" : "text-on-surface-variant hover:text-primary/70"
              )}
            >
              <LayoutDashboard className="w-5 h-5" />
              <span className="text-[10px] font-bold uppercase tracking-widest">Home</span>
            </button>

            <button 
              onClick={() => setView('insights')}
              className={cn(
                "flex flex-col items-center gap-1 transition-colors",
                view === 'insights' ? "text-primary" : "text-on-surface-variant hover:text-primary/70"
              )}
            >
              <PieChart className="w-5 h-5" />
              <span className="text-[10px] font-bold uppercase tracking-widest">Insights</span>
            </button>

            <button 
              onClick={() => setView('add')}
              className="flex items-center justify-center w-12 h-12 -mt-10 rounded-2xl bg-primary text-white shadow-xl shadow-primary/20 active:scale-95 transition-all"
            >
              <Plus className="w-6 h-6" />
            </button>

            <button 
              onClick={() => setView('journal')}
              className={cn(
                "flex flex-col items-center gap-1 transition-colors",
                view === 'journal' ? "text-primary" : "text-on-surface-variant hover:text-primary/70"
              )}
            >
              <Newspaper className="w-5 h-5" />
              <span className="text-[10px] font-bold uppercase tracking-widest">Journal</span>
            </button>

            <button 
              onClick={() => setView('budget')}
              className={cn(
                "flex flex-col items-center gap-1 transition-colors",
                view === 'budget' ? "text-primary" : "text-on-surface-variant hover:text-primary/70"
              )}
            >
              <Target className="w-5 h-5" />
              <span className="text-[10px] font-bold uppercase tracking-widest">Budget</span>
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}
