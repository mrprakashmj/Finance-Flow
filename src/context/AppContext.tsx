"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { Expense, Income, Budget, Goal, ExpenseCategory } from '@/lib/types';
import { expenseCategories } from '@/lib/types';

interface AppContextType {
  expenses: Expense[];
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  deleteExpense: (id: string) => void;
  incomes: Income[];
  addIncome: (income: Omit<Income, 'id'>) => void;
  deleteIncome: (id: string) => void;
  budgets: Budget[];
  setBudget: (budget: Omit<Budget, 'id'>) => void;
  goals: Goal[];
  addGoal: (goal: Omit<Goal, 'id' | 'currentAmount'>) => void;
  addContribution: (goalId: string, amount: number) => void;
  getSpentAmount: (category: ExpenseCategory) => number;
  totalIncome: number;
  totalExpenses: number;
  totalSavings: number;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

function useLocalStorage<T>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') {
      return initialValue;
    }
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(key, JSON.stringify(storedValue));
      } catch (error) {
        console.error(error);
      }
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [expenses, setExpenses] = useLocalStorage<Expense[]>('expenses', []);
  const [incomes, setIncomes] = useLocalStorage<Income[]>('incomes', []);
  const [budgets, setBudgets] = useLocalStorage<Budget[]>('budgets', expenseCategories.map(cat => ({ id: cat, category: cat, amount: 0 })));
  const [goals, setGoals] = useLocalStorage<Goal[]>('goals', []);
  
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => setIsMounted(true), []);

  const addExpense = (expense: Omit<Expense, 'id'>) => {
    setExpenses(prev => [...prev, { ...expense, id: new Date().toISOString() }]);
  };

  const deleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(expense => expense.id !== id));
  };

  const addIncome = (income: Omit<Income, 'id'>) => {
    setIncomes(prev => [...prev, { ...income, id: new Date().toISOString() }]);
  };

  const deleteIncome = (id: string) => {
    setIncomes(prev => prev.filter(income => income.id !== id));
  };

  const setBudget = (budget: Omit<Budget, 'id'>) => {
    setBudgets(prev => {
        const existing = prev.find(b => b.category === budget.category);
        if (existing) {
            return prev.map(b => b.category === budget.category ? { ...b, amount: budget.amount } : b);
        }
        return [...prev, { ...budget, id: budget.category }];
    });
  };
  
  const addGoal = (goal: Omit<Goal, 'id' | 'currentAmount'>) => {
    setGoals(prev => [...prev, { ...goal, id: new Date().toISOString(), currentAmount: 0 }]);
  };

  const addContribution = (goalId: string, amount: number) => {
    setGoals(goals.map(g => g.id === goalId ? { ...g, currentAmount: g.currentAmount + amount } : g));
  };

  const getSpentAmount = (category: ExpenseCategory) => {
    return expenses
      .filter(e => e.category === category)
      .reduce((sum, e) => sum + e.amount, 0);
  };
  
  const totalIncome = incomes.reduce((sum, income) => sum + income.amount, 0);
  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const totalSavings = goals.reduce((sum, goal) => sum + goal.currentAmount, 0);

  const value = {
    expenses,
    addExpense,
    deleteExpense,
    incomes,
    addIncome,
    deleteIncome,
    budgets,
    setBudget,
    goals,
    addGoal,
    addContribution,
    getSpentAmount,
    totalIncome,
    totalExpenses,
    totalSavings,
  };

  if (!isMounted) {
    return null;
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
