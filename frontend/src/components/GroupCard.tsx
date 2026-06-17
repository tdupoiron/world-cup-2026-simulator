import type { Group, StandingRow, Team } from '../types';

interface GroupCardProps {
  group: Group;
  teamsById: Map<string, Team>;
  standings?: StandingRow[];
}

export default function GroupCard({ group, teamsById, standings }: GroupCardProps) {
  const qualifiedIds = new Set((standings ?? []).slice(0, 2).map((row) => row.teamId));
  const rows = standings
    ? standings.map((row) => ({ team: teamsById.get(row.teamId)!, row }))
    : group.teams.map((team) => ({ team, row: undefined as StandingRow | undefined }));

  return (
    <div
      data-testid={`group-card-${group.group}`}
      className="rounded-2xl border border-white/10 bg-white/5 p-4 shadow-lg backdrop-blur"
    >
      <h3 className="mb-3 text-lg font-bold text-sky-300">Group {group.group}</h3>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs uppercase tracking-wide text-slate-400">
            <th className="pb-2">Team</th>
            <th className="pb-2 text-center">Pts</th>
            <th className="pb-2 text-center">GD</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ team, row }) => (
            <tr
              key={team.id}
              data-testid={`group-${group.group}-team-${team.id}`}
              className={
                qualifiedIds.has(team.id)
                  ? 'border-t border-white/5 font-semibold text-emerald-300'
                  : 'border-t border-white/5'
              }
            >
              <td className="py-1.5">
                <span className="mr-2">{team.flag}</span>
                {team.name}
              </td>
              <td className="py-1.5 text-center">{row ? row.points : '—'}</td>
              <td className="py-1.5 text-center">
                {row ? (row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference) : '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
