import React, {useEffect,useRef} from 'react';
import { Award, Play, RotateCcw, Trophy } from 'lucide-react';
import { formatINR } from '../game/format';
import type { GameState } from '../game/types';

interface EndingModalProps {
  state: GameState;
  onEndless: () => void;
  onRestart: () => void;
}

export const EndingModal: React.FC<EndingModalProps> = ({ state, onEndless, onRestart }) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  useEffect(()=>{dialogRef.current?.querySelector<HTMLButtonElement>("button")?.focus();},[state.ending?.type]);
  if (!state.ending) return null;
  const isWin = state.ending.type !== 'bankrupt';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={state.ending.title} className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto bg-white rounded-3xl shadow-2xl animate-modal-in border border-slate-200">
        <div
          className={`px-8 py-7 text-center text-white ${
            isWin
              ? 'bg-gradient-to-br from-slate-900 via-indigo-900 to-emerald-800'
              : 'bg-gradient-to-br from-slate-900 to-rose-900'
          }`}
        >
          <div className="w-16 h-16 mx-auto rounded-2xl bg-white/15 flex items-center justify-center mb-3 shadow-inner">
            {isWin ? <Trophy className="w-9 h-9 text-amber-300" /> : <Award className="w-9 h-9 text-rose-200" />}
          </div>
          <div className="text-xs font-bold uppercase tracking-widest text-amber-300 mb-1">
            {isWin ? 'Founder Chronicle Complete' : 'Postmortem Epilogue'}
          </div>
          <h2 className="text-3xl font-extrabold">{state.ending.title}</h2>
          <p className="text-sm text-white/85 mt-1.5">{state.ending.subtitle}</p>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <p className="text-sm text-slate-700 leading-relaxed text-center max-w-lg mx-auto">
            {state.ending.summary}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200/70">
              <div className="text-[11px] text-slate-500">Peak Valuation</div>
              <div className="text-base font-extrabold text-indigo-700 tabular-nums mt-0.5">
                {formatINR(state.peakValuation)}
              </div>
            </div>
            <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200/70">
              <div className="text-[11px] text-slate-500">Founder Equity</div>
              <div className="text-base font-extrabold text-emerald-700 tabular-nums mt-0.5">
                {state.founderEquity.toFixed(1)}%
              </div>
            </div>
            <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200/70">
              <div className="text-[11px] text-slate-500">Market Share</div>
              <div className="text-base font-extrabold text-amber-700 tabular-nums mt-0.5">
                {state.playerMarketShare.toFixed(1)}%
              </div>
            </div>
            <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200/70">
              <div className="text-[11px] text-slate-500">Legacy Score</div>
              <div className="text-base font-extrabold text-slate-900 tabular-nums mt-0.5">
                {state.ending.score.toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            {isWin && (
              <button
                onClick={onEndless}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" /> Keep Playing (Endless)
              </button>
            )}
            <button
              onClick={onRestart}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-indigo-700 text-white text-sm font-bold transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" /> Start Fresh with ₹10,000
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
