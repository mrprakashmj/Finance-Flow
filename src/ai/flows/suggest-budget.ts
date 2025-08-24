// This file uses server-side code.
'use server';

/**
 * @fileOverview AI-driven budget suggestion flow.
 *
 * This file defines a Genkit flow that suggests budget allocations for different expense
 * categories based on user-provided income and financial goals. It exports the flow,
 * input, and output types.
 *
 * - `suggestBudget` - The main function to trigger the budget suggestion flow.
 * - `SuggestBudgetInput` - The input type for the `suggestBudget` function, including income and goals.
 * - `SuggestBudgetOutput` - The output type for the `suggestBudget` function, providing suggested budget allocations.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';


const SuggestBudgetInputSchema = z.object({
  monthlyIncome: z.number().describe('Your total monthly income.'),
  financialGoals: z
    .string()
    .describe(
      'A description of your financial goals, e.g., saving for a down payment, paying off debt.'
    ),
  spendingCategories: z
    .string()
    .describe(
      'A comma separated list of spending categories the user wants to budget for, e.g., Food, Rent, Transportation'
    ),
  currentExpenses: z.string().describe('A comma separated list of current expenses for each category, in the same order as the spending categories, e.g., 500, 1500, 200'),
});

export type SuggestBudgetInput = z.infer<typeof SuggestBudgetInputSchema>;

const SuggestBudgetOutputSchema = z.object({
  budgetSuggestions: z
    .string()
    .describe(
      'Suggested budget allocations for each spending category, as a comma separated list, based on your income and financial goals.'
    ),
  reasoning: z
    .string()
    .describe(
      'Explanation of how the budget suggestions were derived, considering the income, goals, and spending categories.'
    ),
});

export type SuggestBudgetOutput = z.infer<typeof SuggestBudgetOutputSchema>;

export async function suggestBudget(input: SuggestBudgetInput): Promise<SuggestBudgetOutput> {
  return suggestBudgetFlow(input);
}

const suggestBudgetPrompt = ai.definePrompt({
  name: 'suggestBudgetPrompt',
  input: {schema: SuggestBudgetInputSchema},
  output: {schema: SuggestBudgetOutputSchema},
  prompt: `You are a personal finance advisor who provides budget suggestions.

  Based on the user's monthly income of {{{monthlyIncome}}}, financial goals of {{{financialGoals}}},
  spending categories of {{{spendingCategories}}}, and current expenses of {{{currentExpenses}}},
  suggest how much money should be allocated to each category.

  Provide budget suggestions as a comma separated list, corresponding to the order of spending categories.
  Also, explain your reasoning for the suggested allocations, considering the user's income, goals, and spending categories.
  Ensure that you take the current expenses into account when determining your budget suggestions.

  Format your answer as a comma separated list of budget suggestions followed by the reasoning.`,
});

const suggestBudgetFlow = ai.defineFlow(
  {
    name: 'suggestBudgetFlow',
    inputSchema: SuggestBudgetInputSchema,
    outputSchema: SuggestBudgetOutputSchema,
  },
  async input => {
    const {output} = await suggestBudgetPrompt(input);
    return output!;
  }
);
