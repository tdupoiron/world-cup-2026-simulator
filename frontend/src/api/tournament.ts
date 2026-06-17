import type { Group, SimulationResult, Team } from '../types';

async function getJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    throw new Error(`Request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export function fetchTeams(): Promise<Team[]> {
  return getJson<Team[]>('/api/teams');
}

export function fetchGroups(): Promise<Group[]> {
  return getJson<Group[]>('/api/groups');
}

export function simulateTournament(seed?: number): Promise<SimulationResult> {
  return getJson<SimulationResult>('/api/simulate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(seed !== undefined ? { seed } : {}),
  });
}
