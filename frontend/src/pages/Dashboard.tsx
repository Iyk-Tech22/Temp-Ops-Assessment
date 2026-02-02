import React from 'react';
import { Layout } from '../components/Layout';
import { TransactionList } from '../components/TransactionList';
import { InsightsPanel } from '../components/InsightsPanel';
import { BudgetForm } from '../components/BudgetForm';
import './Dashboard.css';

export const Dashboard: React.FC = () => {
  return (
    <Layout>
      <div className="dashboard">
        <div className="dashboard-header">
          <h1>Welcome to Your Personal Finance Dashboard</h1>
          <p className="text-lg text-muted">
            Track your spending, get AI-powered insights, and manage your budget
          </p>
        </div>

        <div className="dashboard-grid">
          <div className="dashboard-section">
            <InsightsPanel />
          </div>

          <div className="dashboard-section">
            <TransactionList />
          </div>

          <div className="dashboard-section">
            <BudgetForm />
          </div>
        </div>
      </div>
    </Layout>
  );
};
