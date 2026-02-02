import { Router, Request, Response } from 'express';
import { authenticateToken, AuthRequest } from '../middleware/auth.js';
import { getTransactions } from '../models/Transaction.js';

const router = Router();

router.get('/', authenticateToken, (req: Request, res: Response) => {
  const authReq = req as AuthRequest;
  const transactions = getTransactions();

  const { category, type, startDate, endDate, sortBy, order, limit } = req.query;

  let filtered = [...transactions];

  if (category && typeof category === 'string') {
    filtered = filtered.filter((t) => t.category === category);
  }

  if (type && typeof type === 'string') {
    filtered = filtered.filter((t) => t.type === type);
  }

  if (startDate && typeof startDate === 'string') {
    filtered = filtered.filter((t) => new Date(t.date) >= new Date(startDate));
  }
  if (endDate && typeof endDate === 'string') {
    filtered = filtered.filter((t) => new Date(t.date) <= new Date(endDate));
  }

  if (sortBy && typeof sortBy === 'string') {
    const sortOrder = order === 'asc' ? 1 : -1;
    filtered.sort((a, b) => {
      if (sortBy === 'date') {
        return (new Date(a.date).getTime() - new Date(b.date).getTime()) * sortOrder;
      }
      if (sortBy === 'amount') {
        return (a.amount - b.amount) * sortOrder;
      }
      if (sortBy === 'category') {
        return a.category.localeCompare(b.category) * sortOrder;
      }
      return 0;
    });
  }

  if (limit && typeof limit === 'string') {
    const limitNum = parseInt(limit, 10);
    filtered = filtered.slice(0, limitNum);
  }

  res.json({
    transactions: filtered,
    total: filtered.length,
    userId: authReq.user?.userId,
  });
});

export default router;
