import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../contexts/AuthContext';
import { Login } from '../pages/Login';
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
    useLogin: () => ({
      mutateAsync: vi.fn(),
      isPending: false,
    }),
    useRegister: () => ({
      mutateAsync: vi.fn(),
      isPending: false,
    }),
    useUpdateBudget: () => ({
      mutate: vi.fn(),
      mutateAsync: vi.fn(),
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

describe('Integration Tests', () => {
  describe('Authentication Flow', () => {
    it('renders login form', () => {
      renderWithProviders(<Login />);
      expect(screen.getByLabelText(/Email Address/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Password/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Sign In/i })).toBeInTheDocument();
    });

    it('displays demo credentials', () => {
      renderWithProviders(<Login />);
      expect(screen.getByText(/test@example.com/i)).toBeInTheDocument();
      expect(screen.getByText(/password12345/i)).toBeInTheDocument();
    });
  });

  describe('Dashboard Integration', () => {
    it('renders all dashboard sections', async () => {
      renderWithProviders(<Dashboard />);

      expect(await screen.findByRole('heading', { name: /AI Insights/i })).toBeInTheDocument();
      expect(await screen.findByRole('heading', { name: /Transactions/i })).toBeInTheDocument();
      expect(
        await screen.findByRole('heading', { name: /Budget Configuration/i })
      ).toBeInTheDocument();
    });
  });
});
