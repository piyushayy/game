import React, { type MutableRefObject } from 'react';
import { Flame, Megaphone, TrendingUp, Wallet } from 'lucide-react';
import { getOffice } from '../game/engine';
import { formatINR } from '../game/format';
import type { GameState, GameTab } from '../game/types';
import { MarketShareBar, TrendChart } from './Charts';
import { OfficeScene, type OfficePosition } from './OfficeScene';

interface DashboardViewProps {
  state: GameState;
  onHustle: () => void;
  onNavigate: (tab: GameTab) => void;
  onTakeGig: (gigId: string) => void;
  onStepWeek: () => void;
  positionRef: MutableRefObject<OfficePosition>;
  onInteractEmployee:(id:string)=>void;
  dialogOpen:boolean;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  state,
  onHustle,
  onNavigate,
  onTakeGig,
  onStepWeek,
  positionRef,
  onInteractEmployee,
  dialogOpen,
}) => {
  const office = getOffice(state.officeTier);

  return (
    <div className="space-y-5">
      <OfficeScene state={state} positionRef={positionRef} onHustle={onHustle} onTakeGig={onTakeGig} onNavigate={onNavigate} onStepWeek={onStepWeek} onInteractEmployee={onInteractEmployee} dialogOpen={dialogOpen} />

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <TrendChart data={state.history} metric="valuation" color="#4F46E5" label="Company Valuation" />
        <TrendChart data={state.history} metric="cash" color="#059669" label="Cash Balance" />
      </div>

      {/* Lower Split: P&L + Market Share + Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Weekly P&L */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Wallet className="w-4 h-4 text-emerald-600" /> Weekly P&L
            </h3>
            <span className={`text-xs font-extrabold tabular-nums ${state.lastWeekNet >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
              {state.lastWeekNet >= 0 ? '+' : ''}{formatINR(state.lastWeekNet)}
            </span>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Product Revenue</span>
              <span className="font-semibold text-emerald-700 tabular-nums">+{formatINR(state.lastWeekRevenue)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Office Rent ({office.name})</span>
              <span className="font-semibold text-slate-700 tabular-nums">−{formatINR(state.lastWeekRentCost)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Salaries ({state.employees.length} team)</span>
              <span className="font-semibold text-slate-700 tabular-nums">−{formatINR(state.lastWeekSalaryCost)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Cloud & Infra</span>
              <span className="font-semibold text-slate-700 tabular-nums">−{formatINR(state.lastWeekCloudCost)}</span>
            </div>
            {state.lastWeekInterestCost > 0 && (
              <div className="flex justify-between">
                <span className="text-rose-500">Credit Interest</span>
                <span className="font-semibold text-rose-600 tabular-nums">−{formatINR(state.lastWeekInterestCost)}</span>
              </div>
            )}
            <div className="pt-2 border-t border-slate-100 flex justify-between">
              <span className="text-slate-500 flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-amber-500" /> Hype Score
              </span>
              <span className="font-bold text-slate-900 tabular-nums">{Math.round(state.hype)}/100</span>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex gap-2">
            <button onClick={() => onNavigate('market')} className="flex-1 text-xs font-semibold py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 transition cursor-pointer inline-flex items-center justify-center gap-1">
              <Megaphone className="w-3.5 h-3.5" /> Grow
            </button>
            <button onClick={() => onNavigate('team')} className="flex-1 text-xs font-semibold py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 transition cursor-pointer">
              Hire Team
            </button>
          </div>
        </div>

        {/* Market Share Snapshot */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-indigo-600" /> Market Share
            </h3>
            <button onClick={() => onNavigate('market')} className="text-[11px] font-semibold text-indigo-600 hover:underline cursor-pointer">
              Rival Board →
            </button>
          </div>
          <MarketShareBar playerName={state.companyName} playerShare={state.playerMarketShare} rivals={state.rivals} />
          <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Active Campaigns</div>
            {state.activeCampaigns.length === 0 ? (
              <p className="text-xs text-slate-500">No active marketing drives yet.</p>
            ) : (
              state.activeCampaigns.slice(0, 3).map((c) => (
                <div key={c.id} className="flex items-center justify-between text-xs bg-slate-50 rounded-lg px-2.5 py-1.5">
                  <span className="font-medium text-slate-800 truncate">{c.name}</span>
                  <span className="text-emerald-700 font-semibold tabular-nums shrink-0">{c.weeksLeft}w left</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Live Ticker Feed */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col">
          <h3 className="text-sm font-bold text-slate-900 mb-3">Company Pulse</h3>
          <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
            {state.feed.slice(0, 10).map((item) => (
              <div key={item.id} className="text-xs border-l-2 pl-2.5 py-0.5 leading-snug"
                style={{
                  borderColor:
                    item.category === 'story' ? '#D97706' :
                    item.category === 'money' ? '#059669' :
                    item.category === 'rival' ? '#DC2626' :
                    item.category === 'product' ? '#4F46E5' : '#0284C7',
                }}
              >
                <span className="text-[10px] font-bold text-slate-400 mr-1.5 tabular-nums">W{item.week}</span>
                <span className="text-slate-700">{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
