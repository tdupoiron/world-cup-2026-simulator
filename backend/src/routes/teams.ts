import { Router, type Request, type Response } from 'express';
import { teams } from '../data.js';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  res.json(teams);
});

router.get('/:id', (req: Request, res: Response) => {
  const team = teams.find((t) => t.id === req.params.id);
  if (!team) {
    res.status(404).json({ error: 'Team not found' });
    return;
  }
  res.json(team);
});

export default router;
