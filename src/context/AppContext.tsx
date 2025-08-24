
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { db } from '@/lib/firebase';
import { 
  collection, 
  addDoc, 
  deleteDoc, 
  doc, 
  getDocs,
  updateDoc,
  query,
  where,
} from 'firebase/firestore';
import type { Expense, Income, Budget, Goal, ExpenseCategory } from '@/lib/types';
import { expenseCategories } from '@/lib/types';
import { useAuth } from './AuthContext';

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
  loading: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const expensesQuery = query(collection(db, 'expenses'), where('userId', '==', user.uid));
      const expensesSnapshot = await getDocs(expensesQuery);
      setExpenses(expensesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Expense)));

      const incomesQuery = query(collection(db, 'incomes'), where('userId', '==', user.uid));
      const incomesSnapshot = await getDocs(incomesQuery);
      setIncomes(incomesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Income)));

      const budgetsQuery = query(collection(db, 'budgets'), where('userId', '==', user.uid));
      const budgetsSnapshot = await getDocs(budgetsQuery);
      let userBudgets = budgetsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Budget));
      
      // Ensure all expense categories have a budget entry
      const categoriesInBudgets = userBudgets.map(b => b.category);
      const missingCategories = expenseCategories.filter(cat => !categoriesInBudgets.includes(cat));

      if (missingCategories.length > 0) {
        const newBudgetPromises = missingCategories.map(cat => addDoc(collection(db, 'budgets'), {
          category: cat,
          amount: 0,
          userId: user.uid,
        }));
        await Promise.all(newBudgetPromises);
        const newBudgetsSnapshot = await getDocs(budgetsQuery);
        userBudgets = newBudgetsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Budget));
      }
      
      setBudgets(userBudgets);

      const goalsQuery = query(collection(db, 'goals'), where('userId', '==', user.uid));
      const goalsSnapshot = await getDocs(goalsQuery);
      setGoals(goalsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Goal)));

    } catch (error) {
      console.error("Error fetching data: ", error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);


  const addExpense = async (expense: Omit<Expense, 'id'>) => {
    if (!user) return;
    const docRef = await addDoc(collection(db, 'expenses'), {...expense, userId: user.uid});
    setExpenses(prev => [...prev, { ...expense, id: docRef.id }]);
  };

  const deleteExpense = async (id: string) => {
    await deleteDoc(doc(db, 'expenses', id));
    setExpenses(prev => prev.filter(expense => expense.id !== id));
  };

  const addIncome = async (income: Omit<Income, 'id'>) => {
    if (!user) return;
    const docRef = await addDoc(collection(db, 'incomes'), {...income, userId: user.uid});
    setIncomes(prev => [...prev, { ...income, id: docRef.id }]);
  };

  const deleteIncome = async (id: string) => {
    await deleteDoc(doc(db, 'incomes', id));
    setIncomes(prev => prev.filter(income => income.id !== id));
  };

  const setBudget = async (budget: Omit<Budget, 'id'>) => {
    if (!user) return;
    const existingBudget = budgets.find(b => b.category === budget.category);
    if (existingBudget) {
      const budgetRef = doc(db, 'budgets', existingBudget.id);
      await updateDoc(budgetRef, { amount: budget.amount });
      setBudgets(prev => prev.map(b => b.id === existingBudget.id ? { ...b, amount: budget.amount } : b));
    } else {
      // If budget for category doesn't exist, create it
      const docRef = await addDoc(collection(db, 'budgets'), { ...budget, userId: user.uid });
      setBudgets(prev => [...prev, { ...budget, id: docRef.id }]);
    }
  };
  
  const addGoal = async (goal: Omit<Goal, 'id' | 'currentAmount'>) => {
    if (!user) return;
    const docRef = await addDoc(collection(db, 'goals'), { ...goal, currentAmount: 0, userId: user.uid});
    setGoals(prev => [...prev, { ...goal, id: docRef.id, currentAmount: 0 }]);
  };

  const addContribution = async (goalId: string, amount: number) => {
    const goal = goals.find(g => g.id === goalId);
    if(goal) {
      const goalRef = doc(db, 'goals', goalId);
      const newCurrentAmount = goal.currentAmount + amount;
      await updateDoc(goalRef, { currentAmount: newCurrentAmount });
      setGoals(goals.map(g => g.id === goalId ? { ...g, currentAmount: newCurrentAmount } : g));
    }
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
    loading,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
