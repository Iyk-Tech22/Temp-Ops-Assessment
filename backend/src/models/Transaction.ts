import { z } from 'zod';

export const TransactionCategory = z.enum([
  'groceries',
  'dining',
  'transportation',
  'utilities',
  'entertainment',
  'healthcare',
  'shopping',
  'income',
  'other',
]);

export type TransactionCategory = z.infer<typeof TransactionCategory>;

export const TransactionType = z.enum(['expense', 'income']);
export type TransactionType = z.infer<typeof TransactionType>;

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  category: TransactionCategory;
  type: TransactionType;
  merchant?: string;
}

const categories: TransactionCategory[] = [
  'groceries',
  'dining',
  'transportation',
  'utilities',
  'entertainment',
  'healthcare',
  'shopping',
  'income',
  'other',
];

const merchants = {
  groceries: ['Whole Foods', 'Trader Joes', 'Safeway', 'Costco'],
  dining: ['Chipotle', 'Starbucks', 'Pizza Hut', 'Local Cafe'],
  transportation: ['Uber', 'Lyft', 'Gas Station', 'Metro Card'],
  utilities: ['PG&E', 'Comcast', 'AT&T', 'Water Company'],
  entertainment: ['Netflix', 'Spotify', 'AMC Theaters', 'Steam'],
  healthcare: ['CVS Pharmacy', 'Medical Clinic', 'Dental Office'],
  shopping: ['Amazon', 'Target', 'Best Buy', 'Nike'],
  income: ['Salary Deposit', 'Freelance Payment', 'Investment Return'],
  other: ['Miscellaneous', 'Transfer', 'ATM Withdrawal'],
};

const generateTransactions = (count: number = 50): Transaction[] => {
  const transactions: Transaction[] = [];
  const now = new Date();

  for (let i = 0; i < count; i++) {
    const daysAgo = Math.floor(Math.random() * 90);
    const date = new Date(now);
    date.setDate(date.getDate() - daysAgo);

    const category = categories[Math.floor(Math.random() * categories.length)];
    const type: TransactionType = category === 'income' ? 'income' : 'expense';
    const merchantList = merchants[category];
    const merchant = merchantList[Math.floor(Math.random() * merchantList.length)];

    const amount =
      type === 'income'
        ? Math.floor(Math.random() * 3000) + 1000
        : Math.floor(Math.random() * 200) + 10;

    transactions.push({
      id: `txn_${i + 1}_${Date.now()}`,
      date: date.toISOString().split('T')[0],
      description: `${merchant} - ${category}`,
      amount,
      category,
      type,
      merchant,
    });
  }

  return transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

let transactions = generateTransactions(50);

export const getTransactions = (): Transaction[] => {
  return transactions;
};
