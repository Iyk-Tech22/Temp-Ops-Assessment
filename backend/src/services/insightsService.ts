import { Transaction } from '../models/Transaction.js';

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

export class InsightsService {
  private analyzeSpending(transactions: Transaction[]): SpendingAnalysis {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const recentTransactions = transactions.filter((t) => new Date(t.date) >= thirtyDaysAgo);

    const totalSpent = recentTransactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalIncome = recentTransactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const categoryBreakdown: Record<string, number> = {};
    recentTransactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        categoryBreakdown[t.category] = (categoryBreakdown[t.category] || 0) + t.amount;
      });

    const topCategories = Object.entries(categoryBreakdown)
      .map(([category, amount]) => ({
        category,
        amount,
        percentage: (amount / totalSpent) * 100,
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);

    return {
      totalSpent,
      totalIncome,
      netCashFlow: totalIncome - totalSpent,
      categoryBreakdown,
      topCategories,
      trends: {
        weekOverWeek: this.calculateWeekOverWeek(transactions),
        monthOverMonth: this.calculateMonthOverMonth(transactions),
      },
    };
  }

  private calculateWeekOverWeek(transactions: Transaction[]): number {
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

    const thisWeek = transactions
      .filter((t) => t.type === 'expense' && new Date(t.date) >= oneWeekAgo)
      .reduce((sum, t) => sum + t.amount, 0);

    const lastWeek = transactions
      .filter(
        (t) =>
          t.type === 'expense' && new Date(t.date) >= twoWeeksAgo && new Date(t.date) < oneWeekAgo
      )
      .reduce((sum, t) => sum + t.amount, 0);

    return lastWeek === 0 ? 0 : ((thisWeek - lastWeek) / lastWeek) * 100;
  }

  private calculateMonthOverMonth(transactions: Transaction[]): number {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const thisMonth = transactions
      .filter((t) => {
        const date = new Date(t.date);
        return (
          t.type === 'expense' &&
          date.getMonth() === currentMonth &&
          date.getFullYear() === currentYear
        );
      })
      .reduce((sum, t) => sum + t.amount, 0);

    const lastMonth = transactions
      .filter((t) => {
        const date = new Date(t.date);
        const lastMonthDate = new Date(currentYear, currentMonth - 1);
        return (
          t.type === 'expense' &&
          date.getMonth() === lastMonthDate.getMonth() &&
          date.getFullYear() === lastMonthDate.getFullYear()
        );
      })
      .reduce((sum, t) => sum + t.amount, 0);

    return lastMonth === 0 ? 0 : ((thisMonth - lastMonth) / lastMonth) * 100;
  }

  private detectAnomalies(transactions: Transaction[], analysis: SpendingAnalysis): Insight[] {
    const insights: Insight[] = [];
    const recentExpenses = transactions.filter((t) => t.type === 'expense').slice(0, 10);

    recentExpenses.forEach((transaction) => {
      const categoryAvg =
        analysis.categoryBreakdown[transaction.category] /
        transactions.filter((t) => t.category === transaction.category).length;

      if (transaction.amount > categoryAvg * 2) {
        insights.push({
          id: `anomaly_${transaction.id}`,
          type: 'warning',
          category: transaction.category,
          title: 'Unusual Transaction Detected',
          message: `Your ${transaction.category} purchase of $${transaction.amount} is significantly higher than your average of $${categoryAvg.toFixed(2)}`,
          priority: 8,
          actionable: true,
          recommendation: 'Review this transaction to ensure it was intentional.',
        });
      }
    });

    return insights;
  }

  private generateRecommendations(analysis: SpendingAnalysis): Insight[] {
    const insights: Insight[] = [];

    if (analysis.netCashFlow < 0) {
      insights.push({
        id: 'cashflow_negative',
        type: 'warning',
        category: 'budget',
        title: 'Negative Cash Flow',
        message: `You spent $${Math.abs(analysis.netCashFlow).toFixed(2)} more than you earned this month.`,
        priority: 10,
        actionable: true,
        recommendation:
          'Consider reducing spending in your top expense categories or finding additional income sources.',
      });
    } else if (analysis.netCashFlow > 0) {
      insights.push({
        id: 'cashflow_positive',
        type: 'success',
        category: 'budget',
        title: 'Positive Cash Flow',
        message: `Great job! You saved $${analysis.netCashFlow.toFixed(2)} this month.`,
        priority: 5,
        actionable: true,
        recommendation: 'Consider investing this surplus or adding it to your emergency fund.',
      });
    }

    analysis.topCategories.forEach((cat, index) => {
      if (cat.percentage > 30 && cat.category !== 'income') {
        insights.push({
          id: `category_high_${cat.category}`,
          type: 'info',
          category: cat.category,
          title: `High ${cat.category} Spending`,
          message: `${cat.category} accounts for ${cat.percentage.toFixed(1)}% of your total spending ($${cat.amount.toFixed(2)}).`,
          priority: 7 - index,
          actionable: true,
          recommendation: `Look for ways to reduce ${cat.category} expenses, such as meal planning or finding cheaper alternatives.`,
        });
      }
    });

    if (analysis.trends.weekOverWeek > 20) {
      insights.push({
        id: 'trend_increasing',
        type: 'warning',
        category: 'trends',
        title: 'Spending Increasing',
        message: `Your spending increased by ${analysis.trends.weekOverWeek.toFixed(1)}% compared to last week.`,
        priority: 6,
        actionable: true,
        recommendation: 'Review your recent purchases and identify areas where you can cut back.',
      });
    } else if (analysis.trends.weekOverWeek < -20) {
      insights.push({
        id: 'trend_decreasing',
        type: 'success',
        category: 'trends',
        title: 'Spending Decreasing',
        message: `Excellent! Your spending decreased by ${Math.abs(analysis.trends.weekOverWeek).toFixed(1)}% compared to last week.`,
        priority: 4,
        actionable: false,
      });
    }

    insights.push({
      id: 'tip_emergency_fund',
      type: 'tip',
      category: 'savings',
      title: 'Build an Emergency Fund',
      message: 'Financial experts recommend saving 3-6 months of expenses for emergencies.',
      priority: 3,
      actionable: true,
      recommendation: 'Set up automatic transfers to a high-yield savings account.',
    });

    return insights;
  }

  public generateInsights(transactions: Transaction[]): {
    insights: Insight[];
    analysis: SpendingAnalysis;
  } {
    const analysis = this.analyzeSpending(transactions);
    const anomalies = this.detectAnomalies(transactions, analysis);
    const recommendations = this.generateRecommendations(analysis);

    const allInsights = [...anomalies, ...recommendations].sort((a, b) => b.priority - a.priority);

    return {
      insights: allInsights,
      analysis,
    };
  }
}

export const insightsService = new InsightsService();
