import React from 'react';
import { useInsights, Insight } from '../api/hooks';
import './InsightsPanel.css';

export const InsightsPanel: React.FC = () => {
  const { data, isLoading, error } = useInsights();

  if (isLoading) {
    return (
      <div className="card">
        <div className="loading-state">
          <span className="spinner"></span>
          <p>Generating insights...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card">
        <div className="error-state">
          <p className="text-error">Failed to load insights</p>
        </div>
      </div>
    );
  }

  const insights = data?.insights || [];
  const analysis = data?.analysis;

  return (
    <div className="insights-panel">
      <h2 className="mb-lg">AI Insights</h2>

      {analysis && (
        <div className="analysis-summary grid grid-cols-3 mb-xl">
          <div className="stat-card card">
            <div className="stat-label">Total Spent</div>
            <div className="stat-value stat-expense">${analysis.totalSpent.toFixed(2)}</div>
            <div className="stat-trend">
              {analysis.trends.weekOverWeek > 0 ? '↑' : '↓'}{' '}
              {Math.abs(analysis.trends.weekOverWeek).toFixed(1)}% vs last week
            </div>
          </div>

          <div className="stat-card card">
            <div className="stat-label">Total Income</div>
            <div className="stat-value stat-income">${analysis.totalIncome.toFixed(2)}</div>
            <div className="stat-trend">Last 30 days</div>
          </div>

          <div className="stat-card card">
            <div className="stat-label">Net Cash Flow</div>
            <div
              className={`stat-value ${analysis.netCashFlow >= 0 ? 'stat-income' : 'stat-expense'}`}
            >
              {analysis.netCashFlow >= 0 ? '+' : ''}${analysis.netCashFlow.toFixed(2)}
            </div>
            <div className="stat-trend">
              {analysis.netCashFlow >= 0 ? 'Positive' : 'Negative'} balance
            </div>
          </div>
        </div>
      )}

      <div className="insights-list">
        {insights.map((insight: Insight) => (
          <div key={insight.id} className={`insight-card card insight-${insight.type}`}>
            <div className="insight-header">
              <div className="insight-title-group">
                <h4>{insight.title}</h4>
                <span className={`badge badge-${insight.type}`}>{insight.category}</span>
              </div>
            </div>
            <p className="insight-message">{insight.message}</p>
            {insight.recommendation && (
              <div className="insight-recommendation">
                <strong>Recommendation:</strong> {insight.recommendation}
              </div>
            )}
          </div>
        ))}
      </div>

      {insights.length === 0 && (
        <div className="empty-state">
          <p className="text-muted">No insights available yet</p>
        </div>
      )}
    </div>
  );
};
