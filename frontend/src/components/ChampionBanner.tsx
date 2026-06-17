import type { Team } from '../types';

interface ChampionBannerProps {
  champion: Team;
  runnerUp: Team;
}

export default function ChampionBanner({ champion, runnerUp }: ChampionBannerProps) {
  return (
    <div
      data-testid="champion-banner"
      className="rounded-3xl border border-amber-300/40 bg-gradient-to-r from-amber-500/20 to-yellow-300/10 p-6 text-center shadow-xl"
    >
      <p className="text-sm uppercase tracking-[0.3em] text-amber-200">World Champions</p>
      <p data-testid="champion-name" className="mt-2 text-4xl font-extrabold text-amber-100">
        <span className="mr-2">{champion.flag}</span>
        {champion.name}
        <span className="ml-3">🏆</span>
      </p>
      <p className="mt-2 text-sm text-slate-300">
        Runner-up: <span className="font-semibold">{runnerUp.flag} {runnerUp.name}</span>
      </p>
    </div>
  );
}
