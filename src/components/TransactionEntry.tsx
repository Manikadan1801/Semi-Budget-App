import React, { useState } from 'react';
import { 
  X, 
  ChevronRight, 
  Calendar, 
  Edit3, 
  CloudUpload, 
  Camera, 
  Delete, 
  CheckCircle2,
  ShoppingCart,
  Car,
  Utensils,
  Zap,
  ShoppingBag,
  HeartPulse,
  Gamepad2,
  MoreHorizontal
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';
import { Transaction, TransactionType, CATEGORIES } from '@/src/types';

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

interface TransactionEntryProps {
  onSave: (transaction: Omit<Transaction, 'id' | 'createdAt'>) => void;
  onCancel: () => void;
}

export default function TransactionEntry({ onSave, onCancel }: TransactionEntryProps) {
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('0.00');
  const [category, setCategory] = useState('other');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }));
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

  const handleNumberClick = (val: string) => {
    setAmount(prev => {
      if (prev === '0.00') {
        if (val === '.') return '0.';
        return val;
      }
      if (val === '.' && prev.includes('.')) return prev;
      
      // Limit to 2 decimal places
      if (prev.includes('.') && prev.split('.')[1]?.length >= 2) return prev;

      return prev + val;
    });
  };

  const handleBackspace = () => {
    setAmount(prev => {
      if (prev === '0.00') return '0.00';
      if (prev.length <= 1) return '0.00';
      return prev.slice(0, -1);
    });
  };

  const handleSave = () => {
    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      // Simple validation
      return;
    }

    onSave({
      amount: numericAmount,
      type,
      category,
      date,
      note: note || (type === 'expense' ? 'New Expense' : 'New Income'),
    });
  };

  const formatAmount = (val: string) => {
    if (val === '0.00') return '0.00';
    return val;
  };

  return (
    <div className="flex flex-col min-h-screen bg-surface">
      {/* Header */}
      <header className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-surface/80 backdrop-blur-md">
        <div className="container max-w-4xl mx-auto flex items-center justify-between">
          <button 
            onClick={onCancel}
            className="p-2 transition-colors rounded-full text-on-surface-variant hover:bg-surface-container-high"
          >
            <X className="w-6 h-6" />
          </button>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight font-headline text-primary">New Transaction</h1>
          <button 
            onClick={handleSave}
            className="px-4 py-2 font-semibold transition-opacity font-label text-primary hover:opacity-80"
          >
            SAVE
          </button>
        </div>
      </header>

      <main className="container flex-grow max-w-4xl px-6 mx-auto pb-32 pt-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Left Column: Form Inputs */}
          <div className="space-y-8">
            {/* Transaction Type Toggle */}
            <div className="flex justify-center md:justify-start">
              <div className="bg-surface-container-low p-1.5 rounded-xl flex w-full max-w-xs">
                <button 
                  onClick={() => setType('expense')}
                  className={cn(
                    "flex-1 py-2 px-4 rounded-lg font-label font-semibold text-sm transition-all",
                    type === 'expense' 
                      ? "bg-primary text-white shadow-sm" 
                      : "text-on-surface-variant hover:bg-surface-container-high"
                  )}
                >
                  Expense
                </button>
                <button 
                  onClick={() => setType('income')}
                  className={cn(
                    "flex-1 py-2 px-4 rounded-lg font-label font-semibold text-sm transition-all",
                    type === 'income' 
                      ? "bg-primary text-white shadow-sm" 
                      : "text-on-surface-variant hover:bg-surface-container-high"
                  )}
                >
                  Income
                </button>
              </div>
            </div>

            {/* Amount Display */}
            <div className="text-center md:text-left">
              <label className="block font-label text-[10px] uppercase tracking-widest text-on-surface-variant mb-2">
                Transaction Amount
              </label>
              <div className="flex items-center justify-center md:justify-start gap-1">
                <span className="text-4xl font-extrabold opacity-50 font-headline text-primary">₹</span>
                <span className="text-7xl md:text-8xl font-extrabold tracking-tighter font-headline text-primary">
                  {formatAmount(amount)}
                </span>
              </div>
            </div>

            {/* Meta Inputs */}
            <div className="space-y-6">
              {/* Category Selector */}
              <div 
                onClick={() => setIsCategoryModalOpen(true)}
                className="flex items-center justify-between py-4 border-b cursor-pointer group border-outline-variant/30 hover:border-primary transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="flex items-center justify-center w-12 h-12 transition-colors rounded-full bg-surface-container-high text-primary group-hover:bg-primary/10">
                    {category ? (
                      React.createElement(ICON_MAP[CATEGORIES.find(c => c.id === category)?.icon || 'MoreHorizontal'], { className: "w-6 h-6" })
                    ) : (
                      <MoreHorizontal className="w-6 h-6" />
                    )}
                  </div>
                  <div>
                    <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">Category</p>
                    <p className="font-bold text-lg font-headline text-on-surface">
                      {category ? CATEGORIES.find(c => c.id === category)?.name : 'Select Category'}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-outline group-hover:text-primary transition-transform group-hover:translate-x-1" />
              </div>

              <AnimatePresence>
                {isCategoryModalOpen && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8">
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      onClick={() => setIsCategoryModalOpen(false)}
                      className="absolute inset-0 bg-on-background/40 backdrop-blur-sm"
                    />
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.9, y: 20 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9, y: 20 }}
                      className="relative w-full max-w-2xl bg-surface rounded-[2rem] shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
                    >
                      <header className="flex items-center justify-between px-8 py-6 border-b border-outline-variant/10">
                        <h2 className="text-2xl font-bold font-headline text-primary">Select Category</h2>
                        <button onClick={() => setIsCategoryModalOpen(false)} className="p-2 hover:bg-surface-container-high rounded-full transition-colors">
                          <X className="w-6 h-6" />
                        </button>
                      </header>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 p-8 overflow-y-auto">
                        {CATEGORIES.map((cat) => (
                          <button
                            key={cat.id}
                            onClick={() => {
                              setCategory(cat.id);
                              setIsCategoryModalOpen(false);
                            }}
                            className={cn(
                              "flex flex-col items-center gap-3 p-6 rounded-2xl transition-all border",
                              category === cat.id 
                                ? "bg-primary text-white border-primary shadow-lg scale-105" 
                                : "bg-surface-container-low hover:bg-surface-container-high border-transparent hover:border-outline-variant/30"
                            )}
                          >
                            {React.createElement(ICON_MAP[cat.icon], { className: "w-8 h-8" })}
                            <span className="text-sm font-bold">{cat.name}</span>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Date Picker */}
                <div className="flex flex-col py-3 border-b border-outline-variant/30 hover:border-primary transition-colors">
                  <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mb-1">Date</p>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-secondary" />
                    <p className="text-sm font-bold font-headline text-on-surface">{date}</p>
                  </div>
                </div>
                {/* Note Field */}
                <div className="flex flex-col py-3 border-b border-outline-variant/30 hover:border-primary transition-colors">
                  <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mb-1">Note</p>
                  <div className="flex items-center gap-2">
                    <Edit3 className="w-4 h-4 text-secondary" />
                    <input 
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Add details..."
                      className="w-full p-0 text-sm bg-transparent border-none focus:ring-0 font-body text-on-surface placeholder:text-outline"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Upload Document Section */}
            <div>
              <button className="w-full flex items-center justify-between p-6 rounded-2xl bg-surface-container-low border border-outline-variant/20 hover:bg-surface-container-high transition-all group hover:shadow-md">
                <div className="flex items-center gap-4">
                  <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                    <CloudUpload className="w-6 h-6" />
                  </div>
                  <div className="text-left">
                    <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">Supporting Document</p>
                    <p className="font-bold text-lg font-headline text-on-surface">Upload Bill or Invoice</p>
                  </div>
                </div>
                <Camera className="w-6 h-6 transition-colors text-outline group-hover:text-primary" />
              </button>
            </div>
          </div>

          {/* Right Column: Keypad & Quick Select */}
          <div className="space-y-8">
            {/* Numeric Keypad */}
            <div className="numpad-grid">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, '.', 0].map((val) => (
                <button 
                  key={val}
                  onClick={() => handleNumberClick(val.toString())}
                  className="flex items-center justify-center h-20 text-2xl font-bold transition-all border rounded-2xl bg-surface-container-lowest font-headline text-on-surface active:scale-95 hover:bg-surface-container-low border-outline-variant/10 hover:border-outline-variant/30 hover:shadow-sm"
                >
                  {val}
                </button>
              ))}
              <button 
                onClick={handleBackspace}
                className="flex items-center justify-center h-20 text-2xl font-bold transition-all rounded-2xl bg-surface-container-low font-headline text-tertiary active:scale-95 hover:bg-tertiary/10"
              >
                <Delete className="w-8 h-8" />
              </button>
            </div>

            {/* Quick Category Chips */}
            <div>
              <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mb-4">Quick Select</p>
              <div className="flex flex-wrap gap-3">
                {CATEGORIES.slice(0, 6).map((cat) => (
                  <button 
                    key={cat.id}
                    onClick={() => setCategory(cat.id)}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-bold transition-all border",
                      category === cat.id 
                        ? "bg-secondary text-white border-secondary shadow-md scale-105" 
                        : "bg-surface-container-high text-on-surface-variant hover:bg-secondary hover:text-white border-transparent"
                    )}
                  >
                    {React.createElement(ICON_MAP[cat.icon], { className: "w-4 h-4" })}
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Action Area */}
      <div className="fixed bottom-0 left-0 w-full p-6 md:p-8 pointer-events-none bg-gradient-to-t from-surface to-transparent z-20">
        <div className="container max-w-4xl mx-auto">
          <button 
            onClick={handleSave}
            className="flex items-center justify-center w-full gap-3 h-16 rounded-full font-bold text-xl shadow-2xl transition-all pointer-events-auto bg-gradient-to-br from-primary to-primary-container text-white font-headline active:scale-95 hover:shadow-primary/20 hover:scale-[1.02]"
          >
            Add Transaction
            <CheckCircle2 className="w-6 h-6 fill-white/20" />
          </button>
        </div>
      </div>
    </div>
  );
}
