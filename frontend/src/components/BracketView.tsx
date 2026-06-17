import type { KnockoutMatch, KnockoutRound, Team } from '../types';

interface BracketViewProps {
  rounds: KnockoutRound[];
  teamsById: Map<string, Team>;
}

function teamLabel(teamsById: Map<string, Team>, id: string): string {
  const team = teamsById.get(id);
  return team ? `${team.flag} ${team.code}` : id;
}

function MatchRow({ match, teamsById }: { match: KnockoutMatch; teamsById: Map<string, Team> }) {
  const pens =
    match.homePenalties !== undefined
      ? ` (${match.homePenalties}–${match.awayPenalties} pens)`
      : '';
  return (
    <div className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm">
      <div className={match.winner === match.home ? 'font-semibold text-emerald-300' : ''}>
        {teamLabel(teamsById, match.home)} <span className="float-right">{match.homeGoals}</span>
      </div>
      <div className={match.winner === match.away ? 'font-semibold text-emerald-300' : ''}>
        {teamLabel(teamsById, match.away)} <span className="float-right">{match.awayGoals}</span>
      </div>
      {pens && <div className="mt-1 text-xs text-slate-400">{pens.trim()}</div>}
    </div>
  );
}

export default function BracketView({ rounds, teamsById }: BracketViewProps) {
  return (
    <div data-testid="bracket" className="flex gap-4 overflow-x-auto pb-2">
      {rounds.map((round) => (
        <div
          key={round.name}
          data-testid={`round-${round.name.replace(/\s+/g, '-').toLowerCase()}`}
          className="min-w-[220px] flex-shrink-0"
        >
          <h4 className="mb-2 text-sm font-bold uppercase tracking-wide text-sky-300">
            {round.name}
          </h4>
          <div className="flex flex-col gap-2">
            {round.matches.map((match, i) => (
              <MatchRow key={`${round.name}-${i}`} match={match} teamsById={teamsById} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
