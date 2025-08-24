"use client";

import { useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PlusCircle } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { formatCurrency } from '@/lib/utils';
import { useToast } from "@/hooks/use-toast";
import type { Goal } from '@/lib/types';

const goalSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  targetAmount: z.coerce.number().positive('Target amount must be positive'),
  deadline: z.string().min(1, 'Deadline is required'),
});

const contributionSchema = z.object({
    amount: z.coerce.number().positive('Contribution must be positive'),
});

type GoalFormValues = z.infer<typeof goalSchema>;
type ContributionFormValues = z.infer<typeof contributionSchema>;

function ContributeDialog({ goal, children }: { goal: Goal, children: React.ReactNode }) {
    const { addContribution } = useApp();
    const { toast } = useToast();
    const [isOpen, setIsOpen] = useState(false);
    const form = useForm<ContributionFormValues>({
        resolver: zodResolver(contributionSchema),
        defaultValues: { amount: 0 }
    });

    const onSubmit: SubmitHandler<ContributionFormValues> = (data) => {
        addContribution(goal.id, data.amount);
        toast({ title: "Contribution Added", description: `${formatCurrency(data.amount)} contributed to ${goal.name}.` });
        form.reset();
        setIsOpen(false);
    }

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add Contribution to "{goal.name}"</DialogTitle>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="amount"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Amount</FormLabel>
                                <FormControl>
                                    <Input type="number" step="0.01" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button type="submit">Add Contribution</Button>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}


export default function GoalsPage() {
  const { goals, addGoal } = useApp();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  const form = useForm<GoalFormValues>({
    resolver: zodResolver(goalSchema),
    defaultValues: {
      name: '',
      targetAmount: 1000,
      deadline: new Date().toISOString().split('T')[0],
    },
  });

  const onSubmit: SubmitHandler<GoalFormValues> = (data) => {
    addGoal(data);
    toast({ title: "Goal Set!", description: `New goal "${data.name}" has been created.` });
    form.reset();
    setIsDialogOpen(false);
  };

  return (
    <>
      <PageHeader title="Savings Goals">
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" /> Add Goal
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Set a New Savings Goal</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Goal Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Vacation Fund" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="targetAmount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Target Amount</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="deadline"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Target Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit">Set Goal</Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </PageHeader>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {goals.length > 0 ? (
          goals.map((goal) => {
            const progress = (goal.currentAmount / goal.targetAmount) * 100;
            return (
              <Card key={goal.id}>
                <CardHeader>
                  <CardTitle>{goal.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <Progress value={progress} />
                    <div className="flex justify-between text-sm">
                      <span className="font-medium text-primary">{formatCurrency(goal.currentAmount)}</span>
                      <span className="text-muted-foreground">{formatCurrency(goal.targetAmount)}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                        Target date: {new Date(goal.deadline).toLocaleDateString()}
                    </p>
                  </div>
                </CardContent>
                <CardFooter>
                  <ContributeDialog goal={goal}>
                    <Button variant="secondary" className="w-full">Add Contribution</Button>
                  </ContributeDialog>
                </CardFooter>
              </Card>
            );
          })
        ) : (
          <Card className="md:col-span-2 lg:col-span-3">
             <CardContent className="h-48 flex items-center justify-center">
                <p className="text-muted-foreground">No goals set yet. Add one to get started!</p>
             </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}
