import { Router, Request, Response } from 'express';
import { authenticateToken, AuthRequest } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validation.js';
import { getBudget, setBudget, BudgetSchema, getDefaultBudget } from '../models/Budget.js';

const router = Router();

router.get('/', authenticateToken, (req: Request, res: Response) => {
  const authReq = req as AuthRequest;
  const userId = authReq.user?.userId || 'default';

  let budget = getBudget(userId);
  if (!budget) {
    budget = getDefaultBudget();
    setBudget(userId, budget);
  }

  res.json({ budget });
});

router.post('/', authenticateToken, validateRequest(BudgetSchema), (req: Request, res: Response) => {
  const authReq = req as AuthRequest;
  const userId = authReq.user?.userId || 'default';
  console.log(req.body);

  const budget = setBudget(userId, req.body);

  res.json({
    message: 'Budget updated successfully',
    budget,
  });
});

export default router;
