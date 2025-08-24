'use server';

import { suggestBudget, type SuggestBudgetInput, type SuggestBudgetOutput } from '@/ai/flows/suggest-budget';

export async function getBudgetSuggestion(input: SuggestBudgetInput): Promise<SuggestBudgetOutput> {
  try {
    const result = await suggestBudget(input);
    return result;
  } catch (error) {
    console.error('Error getting budget suggestion:', error);
    if (error instanceof Error) {
        return {
          budgetSuggestions: '',
          reasoning: `An error occurred while generating suggestions: ${error.message}`,
        };
    }
    return {
      budgetSuggestions: '',
      reasoning: 'An unknown error occurred while generating suggestions. Please try again.',
    };
  }
}
