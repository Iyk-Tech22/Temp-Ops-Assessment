import React, { useState } from 'react';
import { useTransactions, Transaction } from '../api/hooks';
import './TransactionList.css';

export const TransactionList: React.FC = () => {
  const [category, setCategory] = useState<string>('');
  const [type, setType] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('date');
  const [order, setOrder] = useState<string>('desc');

  const { data, isLoading, error } = useTransactions({
    category: category || undefined,
    type: type || undefined,
    sortBy,
    order,
    limit: 50,
  });

  if (isLoading) {
    return (
      <div className="card">
        <div className="loading-state">
          <span className="spinner"></span>
          <p>Loading transactions...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card">
        <div className="error-state">
          <p className="text-error">Failed to load transactions</p>
        </div>
      </div>
    );
  }

  const transactions = data?.transactions || [];

  return (
    <div className="transaction-list">
      <div className="transaction-header">
        <h2>Transactions</h2>
        <div className="transaction-filters">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="form-select filter-select"
          >
            <option value="">All Categories</option>
            <option value="groceries">Groceries</option>
            <option value="dining">Dining</option>
            <option value="transportation">Transportation</option>
            <option value="utilities">Utilities</option>
            <option value="entertainment">Entertainment</option>
            <option value="healthcare">Healthcare</option>
            <option value="shopping">Shopping</option>
            <option value="income">Income</option>
            <option value="other">Other</option>
          </select>

          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="form-select filter-select"
          >
            <option value="">All Types</option>
            <option value="expense">Expenses</option>
            <option value="income">Income</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="form-select filter-select"
          >
            <option value="date">Sort by Date</option>
            <option value="amount">Sort by Amount</option>
            <option value="category">Sort by Category</option>
          </select>

          <button
            onClick={() => setOrder(order === 'asc' ? 'desc' : 'asc')}
            className="btn btn-secondary btn-sm"
          >
            {order === 'asc' ? '↑' : '↓'}
          </button>
        </div>
      </div>

      <div className="transaction-count">
        <p className="text-sm text-muted">
          Showing {transactions.length} transaction{transactions.length !== 1 ? 's' : ''}
        </p>
      </div>

      <div className="transaction-grid">
        {transactions.map((transaction: Transaction) => (
          <div key={transaction.id} className="transaction-card card">
            <div className="transaction-details">
              <div className="transaction-main">
                <h4>{transaction.description}</h4>
                <p className="text-sm text-muted">{transaction.merchant}</p>
              </div>
              <div className="transaction-meta">
                <span className="badge badge-info">{transaction.category}</span>
                <span className="text-sm text-muted">{transaction.date}</span>
              </div>
            </div>
            <div className="transaction-amount">
              <span
                className={`amount ${transaction.type === 'income' ? 'amount-income' : 'amount-expense'}`}
              >
                {transaction.type === 'income' ? '+' : '-'}${transaction.amount.toFixed(2)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {transactions.length === 0 && (
        <div className="empty-state">
          <p className="text-muted">No transactions found</p>
        </div>
      )}
    </div>
  );
};
