import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import type { Team } from './types.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const teamsPath = join(__dirname, './data/teams.json');

export const teams = JSON.parse(readFileSync(teamsPath, 'utf-8')) as Team[];

export function groupedTeams(): { group: string; teams: Team[] }[] {
  const groups = [...new Set(teams.map((t) => t.group))].sort();
  return groups.map((group) => ({
    group,
    teams: teams.filter((t) => t.group === group),
  }));
}
