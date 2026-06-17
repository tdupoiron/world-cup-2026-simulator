import { useState } from 'react';
import { simulateTournament } from './api/tournament';
import { useTournamentData } from './hooks/useTournamentData';
import type { GroupResult, SimulationResult } from './types';
import ControlPanel from './components/ControlPanel';
import GroupCard from './components/GroupCard';
import BracketView from './components/BracketView';
import ChampionBanner from './components/ChampionBanner';

export default function App() {
  const { groups, teamsById, loading, error } = useTournamentData();
  const [seed, setSeed] = useState('2026');
  const [simulating, setSimulating] = useState(false);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [simError, setSimError] = useState<string | null>(null);

  const standingsByGroup = new Map<string, GroupResult>(
    (result?.groups ?? []).map((g) => [g.group, g]),
  );

  async function handleSimulate() {
    setSimulating(true);
    setSimError(null);
    try {
      const parsed = seed.trim() === '' ? undefined : Number(seed);
      const sim = await simulateTournament(parsed);
      setResult(sim);
    } catch (err) {
      setSimError(err instanceof Error ? err.message : 'Simulation failed');
    } finally {
      setSimulating(false);
    }
  }

  const champion = result ? teamsById.get(result.champion) : undefined;
  const runnerUp = result ? teamsById.get(result.runnerUp) : undefined;

  return (
    <div className="pitch-pattern min-h-screen">
      <header className="mx-auto max-w-6xl px-6 pt-10 pb-6">
        <h1 data-testid="app-title" className="text-3xl font-extrabold sm:text-4xl">
          ⚽ World Cup 2026 Simulator
        </h1>
        <p className="mt-2 max-w-2xl text-slate-300">
          48 nations, 12 groups, one trophy. Run the simulation to play out every group match and
          knockout tie all the way to the final.
        </p>
        <div className="mt-6">
          <ControlPanel
            seed={seed}
            onSeedChange={setSeed}
            onSimulate={handleSimulate}
            loading={simulating}
          />
        </div>
        {simError && (
          <p data-testid="sim-error" className="mt-3 text-sm text-red-300">
            {simError}
          </p>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-6 pb-16">
        {loading && <p className="text-slate-300">Loading teams…</p>}
        {error && <p className="text-red-300">{error}</p>}

        {champion && runnerUp && (
          <section className="mb-10">
            <ChampionBanner champion={champion} runnerUp={runnerUp} />
          </section>
        )}

        {result && (
          <section className="mb-10">
            <h2 className="mb-4 text-xl font-bold">Knockout Bracket</h2>
            <BracketView rounds={result.knockout} teamsById={teamsById} />
          </section>
        )}

        <section>
          <h2 className="mb-4 text-xl font-bold">
            {result ? 'Group Stage Results' : 'Groups'}
          </h2>
          <div
            data-testid="groups-grid"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {groups.map((group) => (
              <GroupCard
                key={group.group}
                group={group}
                teamsById={teamsById}
                standings={standingsByGroup.get(group.group)?.standings}
              />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
