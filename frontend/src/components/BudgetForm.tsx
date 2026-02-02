import React, { useState, useEffect } from 'react';
import { useBudget, useUpdateBudget, Budget } from '../api/hooks';
import './BudgetForm.css';

export const BudgetForm: React.FC = () => {
  const { data, isLoading } = useBudget();
  const updateBudget = useUpdateBudget();

  const [budget, setBudget] = useState<Budget | null>(null);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (data?.budget) {
      setBudget(data.budget);
    }
  }, [data]);

  if (isLoading || !budget) {
    return (
      <div className="card">
        <div className="loading-state">
          <span className="spinner"></span>
          <p>Loading budget...</p>
        </div>
      </div>
    );
  }

  const handleCategoryChange = (category: string, limit: number) => {
    setBudget({
      ...budget,
      categories: {
        ...budget.categories,
        [category]: {
          ...budget.categories[category],
          limit,
        },
      },
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage('');

    try {
      await updateBudget.mutateAsync(budget);
      setSuccessMessage('Budget updated successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error('Failed to update budget:', error);
    }
  };

  const categories = Object.entries(budget.categories).filter(
    ([key]) => key !== 'income'
  );

  const totalBudget = categories.reduce((sum, [, cat]) => sum + cat.limit, 0);

  return (
    <div className="budget-form-container">
      <h2 className="mb-lg">Budget Configuration</h2>

      {successMessage && (
        <div className="alert alert-success mb-lg">
          {successMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="budget-form">
        <div className="budget-summary card mb-lg">
          <div className="budget-summary-content">
            <div>
              <div className="text-sm text-muted mb-xs">Total Monthly Budget</div>
              <div className="budget-total">${totalBudget.toFixed(2)}</div>
            </div>
            <div>
              <div className="text-sm text-muted mb-xs">Alert Threshold</div>
              <div className="flex items-center gap-sm">
                <input
                  type="range"
                  min="50"
                  max="100"
                  value={budget.alertThreshold}
                  onChange={(e) =>
                    setBudget({ ...budget, alertThreshold: parseInt(e.target.value) })
                  }
                  className="threshold-slider"
                />
                <span className="threshold-value">{budget.alertThreshold}%</span>
              </div>
            </div>
          </div>
        </div>

        <div className="budget-categories grid grid-cols-2">
          {categories.map(([category, cat]) => {
            const spent = cat.spent || 0;
            const limit = cat.limit;
            const percentage = limit > 0 ? (spent / limit) * 100 : 0;
            const isOverBudget = percentage > 100;
            const isNearLimit = percentage >= budget.alertThreshold;

            return (
              <div key={category} className="budget-category-card card">
                <div className="category-header">
                  <h4 className="category-name">
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </h4>
                  <span
                    className={`badge ${isOverBudget ? 'badge-error' : isNearLimit ? 'badge-warning' : 'badge-success'}`}
                  >
                    {percentage.toFixed(0)}%
                  </span>
                </div>

                <div className="category-progress">
                  <div className="progress-bar">
                    <div
                      className={`progress-fill ${isOverBudget ? 'progress-over' : isNearLimit ? 'progress-warning' : 'progress-normal'}`}
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                    ></div>
                  </div>
                  <div className="progress-labels">
                    <span className="text-sm">${spent.toFixed(2)} spent</span>
                    <span className="text-sm text-muted">of ${limit.toFixed(2)}</span>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor={`budget-${category}`} className="form-label">
                    Monthly Limit
                  </label>
                  <div className="input-with-prefix">
                    <span className="input-prefix">$</span>
                    <input
                      id={`budget-${category}`}
                      type="number"
                      min="0"
                      step="10"
                      value={cat.limit}
                      onChange={(e) =>
                        handleCategoryChange(category, parseFloat(e.target.value) || 0)
                      }
                      className="form-input"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className="btn btn-primary btn-lg"
            disabled={updateBudget.isPending}
          >
            {updateBudget.isPending ? (
              <>
                <span className="spinner"></span>
                Saving...
              </>
            ) : (
              'Save Budget'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
