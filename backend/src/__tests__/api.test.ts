import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { simulateTournament } from '../simulation.js';
import { teams } from '../data.js';

const TOTAL_TEAMS = 48;
const TOTAL_GROUPS = 12;

describe('GET /api/teams', () => {
  it('returns 200 with an array of teams', async () => {
    const res = await request(app).get('/api/teams');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it(`returns all ${TOTAL_TEAMS} teams`, async () => {
    const res = await request(app).get('/api/teams');
    expect(res.body).toHaveLength(TOTAL_TEAMS);
  });

  it('returns teams with required fields', async () => {
    const res = await request(app).get('/api/teams');
    for (const team of res.body) {
      expect(team).toHaveProperty('id');
      expect(team).toHaveProperty('name');
      expect(team).toHaveProperty('code');
      expect(team).toHaveProperty('group');
      expect(team).toHaveProperty('rating');
      expect(team).toHaveProperty('confederation');
    }
  });

  it('returns valid confederation values', async () => {
    const valid = ['UEFA', 'CONMEBOL', 'CONCACAF', 'CAF', 'AFC', 'OFC'];
    const res = await request(app).get('/api/teams');
    for (const team of res.body) {
      expect(valid).toContain(team.confederation);
    }
  });
});

describe('GET /api/teams/:id', () => {
  it('returns 200 with the correct team', async () => {
    const res = await request(app).get('/api/teams/arg');
    expect(res.status).toBe(200);
    expect(res.body.id).toBe('arg');
    expect(res.body.name).toBe('Argentina');
  });

  it('returns 404 for an unknown team id', async () => {
    const res = await request(app).get('/api/teams/not-a-real-team');
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Team not found');
  });
});

describe('GET /api/groups', () => {
  it(`returns all ${TOTAL_GROUPS} groups of 4 teams`, async () => {
    const res = await request(app).get('/api/groups');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(TOTAL_GROUPS);
    for (const group of res.body) {
      expect(group.teams).toHaveLength(4);
    }
  });
});

describe('GET /api/simulate', () => {
  it('returns a complete tournament with a champion', async () => {
    const res = await request(app).get('/api/simulate?seed=2026');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('champion');
    expect(res.body).toHaveProperty('runnerUp');
    expect(res.body.champion).not.toBe(res.body.runnerUp);
  });

  it('produces the standard 5 knockout rounds', async () => {
    const res = await request(app).get('/api/simulate?seed=2026');
    const names = res.body.knockout.map((r: { name: string }) => r.name);
    expect(names).toEqual([
      'Round of 32',
      'Round of 16',
      'Quarter-finals',
      'Semi-finals',
      'Final',
    ]);
  });
});

describe('simulateTournament engine', () => {
  it('is deterministic for a given seed', () => {
    const a = simulateTournament(teams, 2026);
    const b = simulateTournament(teams, 2026);
    expect(a.champion).toBe(b.champion);
    expect(a).toEqual(b);
  });

  it('produces different outcomes for different seeds eventually', () => {
    const champions = new Set(
      Array.from({ length: 12 }, (_, i) => simulateTournament(teams, i + 1).champion),
    );
    expect(champions.size).toBeGreaterThan(1);
  });

  it('plays a full round robin (6 matches) in each group', () => {
    const result = simulateTournament(teams, 7);
    expect(result.groups).toHaveLength(12);
    for (const group of result.groups) {
      expect(group.matches).toHaveLength(6);
      expect(group.standings).toHaveLength(4);
      for (const row of group.standings) {
        expect(row.played).toBe(3);
      }
    }
  });

  it('starts the knockout stage with 32 qualified teams', () => {
    const result = simulateTournament(teams, 7);
    expect(result.knockout[0].matches).toHaveLength(16);
  });

  it('crowns a champion that actually won the final', () => {
    const result = simulateTournament(teams, 99);
    const final = result.knockout[result.knockout.length - 1].matches[0];
    expect(final.winner).toBe(result.champion);
  });
});
