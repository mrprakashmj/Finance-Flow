"use client";

import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import PageHeader from '@/components/PageHeader';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { formatCurrency } from '@/lib/utils';
import { expenseCategories, type ExpenseCategory } from '@/lib/types';
import { useToast } from "@/hooks/use-toast";

const budgetSchema = z.object({
  category: z.enum(expenseCategories, { required_error: 'Category is required' }),
  amount: z.coerce.number().min(0, 'Amount must be non-negative'),
});

type BudgetFormValues = z.infer<typeof budgetSchema>;

export default function BudgetsPage() {
  const { budgets, setBudget, getSpentAmount } = useApp();
  const { toast } = useToast();

  const form = useForm<BudgetFormValues>({
    resolver: zodResolver(budgetSchema),
  });

  const onSubmit: SubmitHandler<BudgetFormValues> = (data) => {
    setBudget(data);
    toast({ title: "Budget Updated", description: `Budget for ${data.category} has been set to ${formatCurrency(data.amount)}.` });
    form.reset({ category: data.category, amount: data.amount });
  };
  
  const selectedCategory = form.watch('category');

  return (
    <>
      <PageHeader title="Budgets" />

      <div className="grid gap-8 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Set Category Budget</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select 
                        onValueChange={(value) => {
                          field.onChange(value);
                          const currentBudget = budgets.find(b => b.category === value)?.amount || 0;
                          form.setValue('amount', currentBudget);
                        }} 
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a category to set budget" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {expenseCategories.map((cat) => (
                            <SelectItem key={cat} value={cat}>
                              {cat}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {selectedCategory && (
                  <FormField
                    control={form.control}
                    name="amount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Budget Amount</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
                <Button type="submit" disabled={!selectedCategory}>Set Budget</Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Budget Overview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {budgets.filter(b => b.amount > 0).length > 0 ? budgets.filter(b => b.amount > 0).map((budget) => {
              const spent = getSpentAmount(budget.category);
              const remaining = budget.amount - spent;
              const progress = (spent / budget.amount) * 100;
              return (
                <div key={budget.id}>
                  <div className="mb-1">
                    <div className="flex justify-between">
                       <span className="font-medium">{budget.category}</span>
                       <span>{formatCurrency(spent)} / {formatCurrency(budget.amount)}</span>
                    </div>
                    <p className={`text-sm ${remaining >= 0 ? 'text-muted-foreground' : 'text-destructive'}`}>
                        {remaining >= 0 ? `${formatCurrency(remaining)} remaining` : `${formatCurrency(Math.abs(remaining))} over budget`}
                    </p>
                  </div>
                  <Progress value={progress} className={progress > 100 ? '[&>div]:bg-destructive' : ''}/>
                </div>
              );
            }) : (
                 <div className="flex items-center justify-center h-[100px] text-muted-foreground text-center">
                    No budgets set. Select a category to set your first budget.
                </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
