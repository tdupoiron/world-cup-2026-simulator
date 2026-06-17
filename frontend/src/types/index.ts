export type Confederation = 'UEFA' | 'CONMEBOL' | 'CONCACAF' | 'CAF' | 'AFC' | 'OFC';

export interface Team {
  id: string;
  name: string;
  code: string;
  flag: string;
  confederation: Confederation;
  group: string;
  rating: number;
  host: boolean;
}

export interface Group {
  group: string;
  teams: Team[];
}

export interface StandingRow {
  teamId: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
}

export interface MatchResult {
  home: string;
  away: string;
  homeGoals: number;
  awayGoals: number;
}

export interface GroupResult {
  group: string;
  matches: MatchResult[];
  standings: StandingRow[];
}

export interface KnockoutMatch {
  home: string;
  away: string;
  homeGoals: number;
  awayGoals: number;
  homePenalties?: number;
  awayPenalties?: number;
  winner: string;
}

export interface KnockoutRound {
  name: string;
  matches: KnockoutMatch[];
}

export interface SimulationResult {
  seed: number;
  groups: GroupResult[];
  knockout: KnockoutRound[];
  champion: string;
  runnerUp: string;
}
