import { useEffect, useState } from 'react';
import { fetchGroups, fetchTeams } from '../api/tournament';
import type { Group, Team } from '../types';

interface TournamentData {
  teams: Team[];
  groups: Group[];
  teamsById: Map<string, Team>;
  loading: boolean;
  error: string | null;
}

export function useTournamentData(): TournamentData {
  const [teams, setTeams] = useState<Team[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([fetchTeams(), fetchGroups()])
      .then(([teamsData, groupsData]) => {
        setTeams(teamsData);
        setGroups(groupsData);
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Failed to load data'))
      .finally(() => setLoading(false));
  }, []);

  const teamsById = new Map(teams.map((team) => [team.id, team]));

  return { teams, groups, teamsById, loading, error };
}
