import { Router, Request, Response } from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { getTransactions } from '../models/Transaction.js';
import { insightsService } from '../services/insightsService.js';

const router = Router();

router.get('/', authenticateToken, (_req: Request, res: Response) => {
  const transactions = getTransactions();
  const { insights, analysis } = insightsService.generateInsights(transactions);

  res.json({
    insights,
    analysis,
    generatedAt: new Date().toISOString(),
  });
});

export default router;
