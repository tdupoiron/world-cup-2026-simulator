interface ControlPanelProps {
  seed: string;
  onSeedChange: (value: string) => void;
  onSimulate: () => void;
  loading: boolean;
}

export default function ControlPanel({
  seed,
  onSeedChange,
  onSimulate,
  loading,
}: ControlPanelProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <label className="text-sm text-slate-300" htmlFor="seed-input">
        Seed
      </label>
      <input
        id="seed-input"
        data-testid="seed-input"
        type="number"
        value={seed}
        onChange={(e) => onSeedChange(e.target.value)}
        placeholder="random"
        className="w-32 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-sky-400"
      />
      <button
        data-testid="simulate-button"
        onClick={onSimulate}
        disabled={loading}
        className="rounded-lg bg-sky-500 px-5 py-2 text-sm font-semibold text-white shadow transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? 'Simulating…' : 'Simulate Tournament'}
      </button>
    </div>
  );
}
