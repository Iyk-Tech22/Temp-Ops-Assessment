import { z } from 'zod';
import { TransactionCategory } from './Transaction.js';

export const BudgetSchema = z.object({
  categories: z.record(
    TransactionCategory,
    z.object({
      limit: z.number().min(0),
      spent: z.number().default(0),
    })
  ),
  totalMonthlyLimit: z.number().positive(),
  alertThreshold: z.number().min(0).max(100).default(80),
});

export type Budget = z.infer<typeof BudgetSchema>;

export interface BudgetCategory {
  limit: number;
  spent: number;
}

let userBudgets: Map<string, Budget> = new Map();

export const getBudget = (userId: string): Budget | undefined => {
  return userBudgets.get(userId);
};

export const setBudget = (userId: string, budget: Budget): Budget => {
  userBudgets.set(userId, budget);
  return budget;
};

export const getDefaultBudget = (): Budget => {
  return {
    categories: {
      groceries: { limit: 500, spent: 0 },
      dining: { limit: 300, spent: 0 },
      transportation: { limit: 200, spent: 0 },
      utilities: { limit: 250, spent: 0 },
      entertainment: { limit: 150, spent: 0 },
      healthcare: { limit: 200, spent: 0 },
      shopping: { limit: 300, spent: 0 },
      income: { limit: 0, spent: 0 },
      other: { limit: 200, spent: 0 },
    },
    totalMonthlyLimit: 2100,
    alertThreshold: 80,
  };
};
