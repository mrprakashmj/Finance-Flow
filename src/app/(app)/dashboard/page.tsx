"use client";

import PageHeader from "@/components/PageHeader";
import SummaryCard from "@/components/SummaryCard";
import ExpensesPieChart from "@/components/charts/ExpensesPieChart";
import IncomeExpenseBarChart from "@/components/charts/IncomeExpenseBarChart";
import SavingsProgressList from "@/components/charts/SavingsProgressList";
import { useApp } from "@/context/AppContext";
import { ArrowDownCircle, ArrowUpCircle, Banknote, Scale } from "lucide-react";

export default function DashboardPage() {
    const { totalIncome, totalExpenses, totalSavings } = useApp();
    const balance = totalIncome - totalExpenses;

    return (
        <>
            <PageHeader title="Dashboard" />
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
                <SummaryCard title="Total Income" value={totalIncome} icon={ArrowUpCircle} />
                <SummaryCard title="Total Expenses" value={totalExpenses} icon={ArrowDownCircle} />
                <SummaryCard title="Current Balance" value={balance} icon={Scale} />
                <SummaryCard title="Total Savings" value={totalSavings} icon={Banknote} />
            </div>

            <div className="grid gap-8 md:grid-cols-2">
                <ExpensesPieChart />
                <IncomeExpenseBarChart />
            </div>

            <div className="mt-8">
                <SavingsProgressList />
            </div>
        </>
    );
}
