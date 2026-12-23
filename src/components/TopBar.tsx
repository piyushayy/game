import React from 'react';
import {
  FastForward,
  Pause,
  Play,
  RotateCcw,
  Save,
  StepForward,
  Volume2,
  VolumeX,
  Wallet,
  TrendingUp,
  Users,
  ShieldCheck,
  PieChart,
} from 'lucide-react';
import { ACT_META, UNICORN_TARGET } from '../game/data';
import { formatINR, formatINRFull, formatNumber, formatRunway, weekToCalendarLabel } from '../game/format';
import type { GameState } from '../game/types';

interface TopBarProps {
  state: GameState;
  onSetSpeed: (speed: 0 | 1 | 2 | 4) => void;
  onStepWeek: () => void;
  onToggleSound: () => void;
  onSave: () => void;
  onReset: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  state,
  onSetSpeed,
  onStepWeek,
  onToggleSound,
  onSave,
  onReset,
}) => {
  const totalUsers = state.products.reduce((s, p) => s + p.users, 0);
  const progressPct = Math.min(100, (state.valuation / UNICORN_TARGET) * 100);
  const actMeta = ACT_META[state.act];
  const runway = formatRunway(state.cash, state.lastWeekNet);

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-xs">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Brand + Act Pill */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-emerald-600 flex items-center justify-center text-white font-extrabold text-sm shadow-sm shrink-0">
            ₹
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900 text-sm sm:text-base truncate">{state.companyName}</span>
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800 whitespace-nowrap">
                Act {state.act} · {actMeta.badge}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-500">
              <span className="tabular-nums font-medium">{weekToCalendarLabel(state.week)}</span>
              <span>·</span>
              <span className="truncate">Runway: <strong className={runway === 'Profitable' ? 'text-emerald-600' : 'text-amber-700'}>{runway}</strong></span>
            </div>
          </div>
        </div>

        {/* Key Metric Pills */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div
            className="px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center gap-2"
            title={`Exact Cash: ${formatINRFull(state.cash)}`}
          >
            <Wallet className={`w-4 h-4 ${state.cash < 0 ? 'text-rose-600' : 'text-emerald-600'}`} />
            <div className="leading-none">
              <div className={`text-xs sm:text-sm font-bold tabular-nums ${state.cash < 0 ? 'text-rose-600' : 'text-slate-900'}`}>
                {formatINR(state.cash)}
              </div>
              <div className={`text-[10px] font-semibold tabular-nums mt-0.5 ${state.lastWeekNet >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                {state.lastWeekNet >= 0 ? '+' : ''}{formatINR(state.lastWeekNet)}/wk
              </div>
            </div>
          </div>

          <div
            className="px-2.5 py-1.5 rounded-xl bg-indigo-50/70 border border-indigo-200/80 flex items-center gap-2"
            title={`Exact Valuation: ${formatINRFull(state.valuation)} (${progressPct.toFixed(2)}% to ₹100Cr)`}
          >
            <TrendingUp className="w-4 h-4 text-indigo-600" />
            <div className="leading-none">
              <div className="text-xs sm:text-sm font-bold text-indigo-950 tabular-nums">{formatINR(state.valuation)}</div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <div className="w-12 h-1.5 rounded-full bg-indigo-200 overflow-hidden">
                  <div className="h-full bg-indigo-600 transition-all duration-300" style={{ width: `${Math.max(2, progressPct)}%` }} />
                </div>
                <span className="text-[10px] font-semibold text-indigo-700 tabular-nums">₹100Cr</span>
              </div>
            </div>
          </div>

          <div className="hidden md:flex px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80 items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-sky-600" />
            <span className="text-xs font-bold text-slate-900 tabular-nums">{formatNumber(totalUsers)}</span>
            <span className="text-[10px] text-slate-500">users</span>
          </div>

          <div className="hidden lg:flex px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80 items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span className="text-xs font-bold text-slate-900 tabular-nums">{Math.round(state.brandTrust)}</span>
            <span className="text-[10px] text-slate-500">trust</span>
          </div>

          <div className="hidden xl:flex px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80 items-center gap-1.5">
            <PieChart className="w-3.5 h-3.5 text-amber-600" />
            <span className="text-xs font-bold text-slate-900 tabular-nums">{state.founderEquity.toFixed(0)}%</span>
            <span className="text-[10px] text-slate-500">equity</span>
          </div>
        </div>

        {/* Simulation Clock Controls */}
        <div className="flex items-center gap-1.5">
          <div className="flex items-center bg-slate-100 rounded-xl p-0.5 border border-slate-200">
            <button
              onClick={() => onSetSpeed(0)}
              title="Pause (Space)"
              className={`p-1.5 rounded-lg transition cursor-pointer ${state.speed === 0 ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
            >
              <Pause className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onSetSpeed(1)}
              title="1x Speed"
              className={`px-2 py-1 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-0.5 ${state.speed === 1 ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
            >
              <Play className="w-3 h-3 fill-current" /> 1x
            </button>
            <button
              onClick={() => onSetSpeed(2)}
              title="2x Speed"
              className={`px-2 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${state.speed === 2 ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
            >
              2x
            </button>
            <button
              onClick={() => onSetSpeed(4)}
              title="4x Speed"
              className={`px-2 py-1 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-0.5 ${state.speed === 4 ? 'bg-amber-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
            >
              <FastForward className="w-3 h-3" /> 4x
            </button>
          </div>

          <button
            onClick={onStepWeek}
            title="Advance 1 Week"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-indigo-700 text-white text-xs font-bold transition cursor-pointer"
          >
            <StepForward className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">+1W</span>
          </button>

          <button
            onClick={onToggleSound}
            title={state.soundEnabled ? 'Mute sound' : 'Unmute sound'}
            className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition cursor-pointer"
          >
            {state.soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 text-slate-400" />}
          </button>

          <button
            onClick={onSave}
            title="Save game"
            className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onReset}
            title="Start new run"
            className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-slate-500 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
