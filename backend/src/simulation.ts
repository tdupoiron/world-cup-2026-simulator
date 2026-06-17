import type {
  Team,
  MatchResult,
  StandingRow,
  GroupResult,
  KnockoutMatch,
  KnockoutRound,
  SimulationResult,
} from './types.js';

/** Deterministic PRNG (mulberry32) so a given seed always yields the same tournament. */
function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Sample a goal count from a Poisson distribution using the Knuth algorithm. */
function poisson(lambda: number, rng: () => number): number {
  const l = Math.exp(-lambda);
  let k = 0;
  let p = 1;
  do {
    k++;
    p *= rng();
  } while (p > l);
  return k - 1;
}

/** Expected goals for the home side derived from the rating gap between the two teams. */
function expectedGoals(attack: number, defense: number): number {
  const diff = attack - defense;
  return Math.max(0.25, 1.35 + diff * 0.05);
}

function simulateMatch(home: Team, away: Team, rng: () => number): MatchResult {
  const homeGoals = poisson(expectedGoals(home.rating, away.rating), rng);
  const awayGoals = poisson(expectedGoals(away.rating, home.rating), rng);
  return { home: home.id, away: away.id, homeGoals, awayGoals };
}

function emptyRow(teamId: string): StandingRow {
  return {
    teamId,
    played: 0,
    won: 0,
    drawn: 0,
    lost: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    goalDifference: 0,
    points: 0,
  };
}

function applyResult(rows: Map<string, StandingRow>, match: MatchResult): void {
  const home = rows.get(match.home)!;
  const away = rows.get(match.away)!;
  home.played++;
  away.played++;
  home.goalsFor += match.homeGoals;
  home.goalsAgainst += match.awayGoals;
  away.goalsFor += match.awayGoals;
  away.goalsAgainst += match.homeGoals;
  if (match.homeGoals > match.awayGoals) {
    home.won++;
    away.lost++;
    home.points += 3;
  } else if (match.homeGoals < match.awayGoals) {
    away.won++;
    home.lost++;
    away.points += 3;
  } else {
    home.drawn++;
    away.drawn++;
    home.points++;
    away.points++;
  }
  for (const row of [home, away]) {
    row.goalDifference = row.goalsFor - row.goalsAgainst;
  }
}

function rankRows(rows: StandingRow[]): StandingRow[] {
  return [...rows].sort(
    (a, b) =>
      b.points - a.points ||
      b.goalDifference - a.goalDifference ||
      b.goalsFor - a.goalsFor ||
      a.teamId.localeCompare(b.teamId),
  );
}

function simulateGroup(group: string, teams: Team[], rng: () => number): GroupResult {
  const rows = new Map<string, StandingRow>();
  for (const team of teams) rows.set(team.id, emptyRow(team.id));

  const matches: MatchResult[] = [];
  for (let i = 0; i < teams.length; i++) {
    for (let j = i + 1; j < teams.length; j++) {
      const match = simulateMatch(teams[i], teams[j], rng);
      matches.push(match);
      applyResult(rows, match);
    }
  }

  return { group, matches, standings: rankRows([...rows.values()]) };
}

function simulateKnockoutMatch(home: Team, away: Team, rng: () => number): KnockoutMatch {
  const result = simulateMatch(home, away, rng);
  const match: KnockoutMatch = {
    home: home.id,
    away: away.id,
    homeGoals: result.homeGoals,
    awayGoals: result.awayGoals,
    winner: '',
  };
  if (result.homeGoals === result.awayGoals) {
    let homePens = 0;
    let awayPens = 0;
    while (homePens === awayPens) {
      homePens = poisson(2.5 + (home.rating - away.rating) * 0.02, rng);
      awayPens = poisson(2.5 + (away.rating - home.rating) * 0.02, rng);
    }
    match.homePenalties = homePens;
    match.awayPenalties = awayPens;
    match.winner = homePens > awayPens ? home.id : away.id;
  } else {
    match.winner = result.homeGoals > result.awayGoals ? home.id : away.id;
  }
  return match;
}

const ROUND_NAMES: Record<number, string> = {
  32: 'Round of 32',
  16: 'Round of 16',
  8: 'Quarter-finals',
  4: 'Semi-finals',
  2: 'Final',
};

/**
 * Simulate the full 48-team World Cup 2026: 12 groups of 4, with the top two of each
 * group plus the eight best third-placed teams advancing to a 32-team knockout bracket.
 */
export function simulateTournament(teams: Team[], seed = Date.now()): SimulationResult {
  const rng = createRng(seed);
  const byId = new Map(teams.map((t) => [t.id, t]));

  const groupNames = [...new Set(teams.map((t) => t.group))].sort();
  const groups: GroupResult[] = groupNames.map((group) =>
    simulateGroup(
      group,
      teams.filter((t) => t.group === group),
      rng,
    ),
  );

  const winners: StandingRow[] = [];
  const runnersUp: StandingRow[] = [];
  const thirds: StandingRow[] = [];
  for (const group of groups) {
    winners.push(group.standings[0]);
    runnersUp.push(group.standings[1]);
    thirds.push(group.standings[2]);
  }
  const bestThirds = rankRows(thirds).slice(0, 8);

  const qualifiers = rankRows([...winners, ...runnersUp, ...bestThirds]);
  let alive = qualifiers.map((row) => byId.get(row.teamId)!);

  const knockout: KnockoutRound[] = [];
  while (alive.length > 1) {
    const matches: KnockoutMatch[] = [];
    const next: Team[] = [];
    for (let i = 0; i < alive.length / 2; i++) {
      const home = alive[i];
      const away = alive[alive.length - 1 - i];
      const match = simulateKnockoutMatch(home, away, rng);
      matches.push(match);
      next.push(byId.get(match.winner)!);
    }
    knockout.push({ name: ROUND_NAMES[alive.length] ?? `Round of ${alive.length}`, matches });
    alive = next;
  }

  const final = knockout[knockout.length - 1].matches[0];
  const champion = final.winner;
  const runnerUp = final.winner === final.home ? final.away : final.home;

  return { seed, groups, knockout, champion, runnerUp };
}
