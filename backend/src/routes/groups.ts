import { Router, type Request, type Response } from 'express';
import { groupedTeams } from '../data.js';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  res.json(groupedTeams());
});

export default router;
