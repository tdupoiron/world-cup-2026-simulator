import { Router, type Request, type Response } from 'express';
import { teams } from '../data.js';
import { simulateTournament } from '../simulation.js';

const router = Router();

function resolveSeed(raw: unknown): number {
  const seed = Number(raw);
  return Number.isFinite(seed) ? Math.trunc(seed) : Date.now();
}

router.post('/', (req: Request, res: Response) => {
  const seed = req.body?.seed !== undefined ? resolveSeed(req.body.seed) : Date.now();
  res.json(simulateTournament(teams, seed));
});

router.get('/', (req: Request, res: Response) => {
  const seed = req.query.seed !== undefined ? resolveSeed(req.query.seed) : Date.now();
  res.json(simulateTournament(teams, seed));
});

export default router;
