"use client";

import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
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
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getBudgetSuggestion } from '@/app/actions';
import { useState } from 'react';
import type { SuggestBudgetOutput } from '@/ai/flows/suggest-budget';
import { Loader2, Wand2 } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { Separator } from '../ui/separator';

const advisorSchema = z.object({
  monthlyIncome: z.coerce.number().positive('Monthly income must be positive'),
  financialGoals: z.string().min(10, 'Please describe your financial goals in more detail.'),
});

type AdvisorFormValues = z.infer<typeof advisorSchema>;

export default function AIAdvisor() {
  const { totalIncome, expenses, budgets } = useApp();
  const [suggestion, setSuggestion] = useState<SuggestBudgetOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<AdvisorFormValues>({
    resolver: zodResolver(advisorSchema),
    defaultValues: {
      monthlyIncome: totalIncome,
      financialGoals: '',
    },
  });

  const onSubmit: SubmitHandler<AdvisorFormValues> = async (data) => {
    setIsLoading(true);
    setSuggestion(null);

    const spendingCategories = budgets.map(b => b.category).join(', ');
    const currentExpenses = budgets.map(b => {
      return expenses.filter(e => e.category === b.category).reduce((sum, e) => sum + e.amount, 0)
    }).join(', ');
    
    const result = await getBudgetSuggestion({
      ...data,
      spendingCategories,
      currentExpenses,
    });
    setSuggestion(result);
    setIsLoading(false);
  };

  const suggestedBudgets = suggestion?.budgetSuggestions.split(',').map(s => parseFloat(s.trim()));

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>AI Budget Advisor</CardTitle>
          <CardDescription>Get personalized budget suggestions based on your financial situation and goals.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="monthlyIncome"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Total Monthly Income</FormLabel>
                    <FormControl>
                      <Input type="number" step="100" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="financialGoals"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Financial Goals</FormLabel>
                    <FormControl>
                      <Textarea placeholder="e.g., Save for a down payment, pay off student loans, build an emergency fund." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <Wand2 className="mr-2 h-4 w-4" />
                )}
                Generate Suggestions
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Suggestions</CardTitle>
          <CardDescription>Here are the AI-powered recommendations for your budget.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading && (
            <div className="flex items-center justify-center h-full min-h-[200px]">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          )}
          {suggestion && (
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Suggested Allocations</h3>
                <div className="space-y-2">
                  {budgets.map((b, index) => (
                     <div key={b.category} className="flex justify-between items-center text-sm">
                        <span>{b.category}</span>
                        <span className="font-mono text-primary">{suggestedBudgets && suggestedBudgets[index] ? formatCurrency(suggestedBudgets[index]) : 'N/A'}</span>
                     </div>
                  ))}
                </div>
              </div>
              <Separator/>
              <div>
                <h3 className="font-semibold mb-2">Reasoning</h3>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{suggestion.reasoning}</p>
              </div>
            </div>
          )}
          {!isLoading && !suggestion && (
            <div className="flex items-center justify-center h-full min-h-[200px]">
              <p className="text-muted-foreground">Your suggestions will appear here.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
