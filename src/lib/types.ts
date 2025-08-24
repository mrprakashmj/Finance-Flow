
export type ExpenseCategory = "Food" | "Transport" | "Utilities" | "Entertainment" | "Fuel" | "Other";

export const expenseCategories: ExpenseCategory[] = ["Food", "Transport", "Utilities", "Entertainment", "Fuel", "Other"];

export interface Expense {
  id: string;
  name: string;
  amount: number;
  category: ExpenseCategory;
  date: string;
  userId?: string;
}

export interface Income {
  id: string;
  name: string;
  amount: number;
  date: string;
  userId?: string;
}

export interface Budget {
  id: string;
  category: ExpenseCategory;
  amount: number;
  userId?: string;
}

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  userId?: string;
}
