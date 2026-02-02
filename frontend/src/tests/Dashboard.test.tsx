import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../contexts/AuthContext';
import { Dashboard } from '../pages/Dashboard';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
    },
  },
});

vi.mock('../api/hooks', () => {
  const mockInsights = {
    isLoading: false,
    data: {
      insights: [],
      analysis: {
        totalSpent: 0,
        totalIncome: 0,
        netCashFlow: 0,
        trends: { weekOverWeek: 0, monthOverMonth: 0 },
      },
    },
    error: null,
  };

  const mockTransactions = {
    isLoading: false,
    data: {
      transactions: [],
    },
    error: null,
  };

  const mockBudget = {
    isLoading: false,
    data: {
      budget: {
        categories: {
          groceries: { limit: 500, spent: 100 },
        },
        totalMonthlyLimit: 2000,
        alertThreshold: 80,
      },
    },
    error: null,
  };

  return {
    useInsights: () => mockInsights,
    useTransactions: () => mockTransactions,
    useBudget: () => mockBudget,
    useUpdateBudget: () => ({
      mutate: vi.fn(),
      isPending: false,
    }),
  };
});

const renderWithProviders = (component: React.ReactElement) => {
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          {component}
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
};

describe('Dashboard Component', () => {
  it('renders dashboard header', async () => {
    renderWithProviders(<Dashboard />);
    expect(
      await screen.findByText(/Welcome to Your Personal Finance Dashboard/i)
    ).toBeInTheDocument();
  });

  it('renders main sections', async () => {
    renderWithProviders(<Dashboard />);
    expect(await screen.findByRole('heading', { name: /AI Insights/i })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: /Transactions/i })).toBeInTheDocument();
    expect(
      await screen.findByRole('heading', { name: /Budget Configuration/i })
    ).toBeInTheDocument();
  });
});
