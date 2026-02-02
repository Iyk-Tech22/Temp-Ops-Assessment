import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from './client';

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  category: string;
  type: 'expense' | 'income';
  merchant?: string;
}

export interface Insight {
  id: string;
  type: 'warning' | 'info' | 'success' | 'tip';
  category: string;
  title: string;
  message: string;
  priority: number;
  actionable: boolean;
  recommendation?: string;
}

export interface SpendingAnalysis {
  totalSpent: number;
  totalIncome: number;
  netCashFlow: number;
  categoryBreakdown: Record<string, number>;
  topCategories: Array<{ category: string; amount: number; percentage: number }>;
  trends: {
    weekOverWeek: number;
    monthOverMonth: number;
  };
}

export interface Budget {
  categories: Record<string, { limit: number; spent: number }>;
  totalMonthlyLimit: number;
  alertThreshold: number;
}

export const login = async (credentials: { email: string; password: string }) => {
  const { data } = await apiClient.post('/auth/login', credentials);
  return data;
};

export const register = async (userData: { email: string; password: string; name: string }) => {
  const { data } = await apiClient.post('/auth/register', userData);
  return data;
};

export const fetchTransactions = async (params?: {
  category?: string;
  type?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: string;
  order?: string;
  limit?: number;
}) => {
  const { data } = await apiClient.get('/transactions', { params });
  return data;
};

export const fetchInsights = async () => {
  const { data } = await apiClient.get('/insights');
  return data;
};

export const fetchBudget = async () => {
  const { data } = await apiClient.get('/budget');
  return data;
};

export const updateBudget = async (budget: Budget) => {
  const { data } = await apiClient.post('/budget', budget);
  return data;
};

export const useTransactions = (params?: Parameters<typeof fetchTransactions>[0]) => {
  return useQuery({
    queryKey: ['transactions', params],
    queryFn: () => fetchTransactions(params),
  });
};

export const useInsights = () => {
  return useQuery({
    queryKey: ['insights'],
    queryFn: fetchInsights,
  });
};

export const useBudget = () => {
  return useQuery({
    queryKey: ['budget'],
    queryFn: fetchBudget,
  });
};

export const useUpdateBudget = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateBudget,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budget'] });
      queryClient.invalidateQueries({ queryKey: ['insights'] });
    },
  });
};

export const useLogin = () => {
  return useMutation({
    mutationFn: login,
  });
};

export const useRegister = () => {
  return useMutation({
    mutationFn: register,
  });
};
