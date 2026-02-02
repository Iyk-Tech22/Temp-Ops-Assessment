import { describe, it, expect, beforeAll } from '@jest/globals';
import request from 'supertest';
import app from '../server';

describe('API Integration Tests', () => {
  let authToken: string;

  describe('Authentication', () => {
    it('should login with valid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'password12345',
        })
        .expect(200);

      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('user');
      expect(response.body.user.email).toBe('test@example.com');

      authToken = response.body.token;
    });

    it('should reject login with invalid credentials', async () => {
      await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'wrongpassword',
        })
        .expect(401);
    });

    it('should validate email format', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'invalid-email',
          password: 'password12345',
        })
        .expect(400);

      expect(response.body).toHaveProperty('errors');
    });
  });

  describe('Transactions API', () => {
    beforeAll(async () => {
      const response = await request(app).post('/api/auth/login').send({
        email: 'test@example.com',
        password: 'password12345',
      });
      authToken = response.body.token;
    });

    it('should require authentication', async () => {
      await request(app).get('/api/transactions').expect(401);
    });

    it('should return transactions with valid token', async () => {
      const response = await request(app)
        .get('/api/transactions')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('transactions');
      expect(Array.isArray(response.body.transactions)).toBe(true);
      expect(response.body).toHaveProperty('total');
    });

    it('should filter transactions by category', async () => {
      const response = await request(app)
        .get('/api/transactions?category=groceries')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.transactions.every((t: any) => t.category === 'groceries')).toBe(true);
    });

    it('should filter transactions by type', async () => {
      const response = await request(app)
        .get('/api/transactions?type=expense')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.transactions.every((t: any) => t.type === 'expense')).toBe(true);
    });

    it('should limit transaction results', async () => {
      const response = await request(app)
        .get('/api/transactions?limit=10')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.transactions.length).toBeLessThanOrEqual(10);
    });
  });

  describe('Insights API', () => {
    it('should require authentication', async () => {
      await request(app).get('/api/insights').expect(401);
    });

    it('should return insights with valid token', async () => {
      const response = await request(app)
        .get('/api/insights')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('insights');
      expect(response.body).toHaveProperty('analysis');
      expect(Array.isArray(response.body.insights)).toBe(true);
      expect(response.body.analysis).toHaveProperty('totalSpent');
      expect(response.body.analysis).toHaveProperty('totalIncome');
    });
  });

  describe('Budget API', () => {
    it('should require authentication', async () => {
      await request(app).get('/api/budget').expect(401);
    });

    it('should return default budget', async () => {
      const response = await request(app)
        .get('/api/budget')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('budget');
      expect(response.body.budget).toHaveProperty('categories');
      expect(response.body.budget).toHaveProperty('totalMonthlyLimit');
    });

    it('should update budget with valid data', async () => {
      const budgetData = {
        categories: {
          groceries: { limit: 600, spent: 0 },
          dining: { limit: 400, spent: 0 },
          transportation: { limit: 250, spent: 0 },
          utilities: { limit: 300, spent: 0 },
          entertainment: { limit: 200, spent: 0 },
          healthcare: { limit: 250, spent: 0 },
          shopping: { limit: 350, spent: 0 },
          income: { limit: 0, spent: 0 },
          other: { limit: 250, spent: 0 },
        },
        totalMonthlyLimit: 2600,
        alertThreshold: 85,
      };

      const response = await request(app)
        .post('/api/budget')
        .set('Authorization', `Bearer ${authToken}`)
        .send(budgetData)
        .expect(200);

      expect(response.body).toHaveProperty('message');
      expect(response.body.budget.totalMonthlyLimit).toBe(2600);
    });

    it('should reject invalid budget data', async () => {
      const invalidBudget = {
        categories: {},
        totalMonthlyLimit: -100,
      };

      await request(app)
        .post('/api/budget')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidBudget)
        .expect(400);
    });
  });
});
