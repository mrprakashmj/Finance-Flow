"use client";

import { useApp } from "@/context/AppContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Bar, BarChart, XAxis, YAxis } from "recharts";
import { formatCurrency } from "@/lib/utils";

export default function IncomeExpenseBarChart() {
  const { totalIncome, totalExpenses } = useApp();

  const data = [
    { name: "Income", value: totalIncome, fill: "hsl(var(--chart-1))" },
    { name: "Expenses", value: totalExpenses, fill: "hsl(var(--chart-2))" },
  ];
  
  const chartConfig = {
    value: {
      label: "Amount",
    },
    Income: {
      label: "Income",
      color: "hsl(var(--chart-1))",
    },
    Expenses: {
      label: "Expenses",
      color: "hsl(var(--chart-2))",
    },
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Income vs. Expenses</CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <BarChart accessibilityLayer data={data} margin={{ top: 20 }}>
            <XAxis dataKey="name" tickLine={false} tickMargin={10} axisLine={false} />
            <YAxis tickFormatter={(value) => formatCurrency(Number(value))} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
            <Bar dataKey="value" radius={8} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
