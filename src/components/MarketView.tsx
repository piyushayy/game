import React from 'react';
import { Briefcase, Crosshair, Megaphone, Swords, Trophy, Zap } from 'lucide-react';
import { MARKETING_CAMPAIGNS } from '../game/data';
import { formatINR } from '../game/format';
import type { GameState, RivalCompany } from '../game/types';
import { MarketShareBar } from './Charts';

interface MarketViewProps {
  state: GameState;
  onLaunchCampaign: (id: string) => void;
  onTakeGig: (id: string) => void;
  onRivalMove: (rivalId: RivalCompany['id'], move: 'pr' | 'benchmark' | 'poach' | 'acquire') => void;
}

export const MarketView: React.FC<MarketViewProps> = ({
  state,
  onLaunchCampaign,
  onTakeGig,
  onRivalMove,
}) => {
  return (
    <div className="space-y-6">
      {/* Market Share Arena */}
      <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Swords className="w-5 h-5 text-rose-600" /> Competitive Arena
            </h2>
            <p className="text-xs text-slate-500">
              Track rival moves and spend cash strategically to capture market share.
              {state.rivalActionCooldown > 0 && (
                <span className="ml-2 text-amber-700 font-semibold">
                  Ops cooldown: {state.rivalActionCooldown} wks
                </span>
              )}
            </p>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 tabular-nums">
            Your Share: {state.playerMarketShare.toFixed(1)}%
          </span>
        </div>

        <MarketShareBar playerName={state.companyName} playerShare={state.playerMarketShare} rivals={state.rivals} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-5">
          {state.rivals.map((rival) => {
            const defeated = rival.acquired || rival.imploded;
            const prCost = Math.round(3_500 * Math.pow(2.4, state.act - 1));
            const benchCost = Math.round(6_000 * Math.pow(2.2, state.act - 1));
            const poachCost = Math.round(18_000 * Math.pow(2.0, state.act - 1));
            const acquireCost = Math.round(rival.valuation * 0.65);

            return (
              <div
                key={rival.id}
                className={`rounded-2xl border p-4 flex flex-col justify-between ${
                  defeated ? 'bg-slate-50 border-slate-200 opacity-70' : 'bg-white border-slate-200/90'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: rival.color }} />
                        <h3 className="font-extrabold text-slate-900 text-sm">{rival.name}</h3>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">{rival.ceo} · {rival.archetype}</p>
                    </div>
                    {defeated ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        <Trophy className="w-3 h-3" /> {rival.acquired ? 'Acquired' : 'Exited'}
                      </span>
                    ) : !rival.active ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-500">
                        Stealth
                      </span>
                    ) : (
                      <span className="text-xs font-extrabold tabular-nums" style={{ color: rival.color }}>
                        {rival.marketShare.toFixed(1)}%
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 bg-slate-50 rounded-lg px-2.5 py-2 mt-2">
                    {rival.lastAction}
                  </p>

                  {!defeated && rival.active && (
                    <div className="grid grid-cols-3 gap-2 text-center mt-3 text-[11px]">
                      <div className="bg-slate-50 rounded-lg py-1.5">
                        <div className="text-slate-400">Quality</div>
                        <div className="font-bold text-slate-900 tabular-nums">{Math.round(rival.quality)}</div>
                      </div>
                      <div className="bg-slate-50 rounded-lg py-1.5">
                        <div className="text-slate-400">Hype</div>
                        <div className="font-bold text-slate-900 tabular-nums">{Math.round(rival.hype)}</div>
                      </div>
                      <div className="bg-slate-50 rounded-lg py-1.5">
                        <div className="text-slate-400">Est. Val</div>
                        <div className="font-bold text-slate-900 tabular-nums">{formatINR(rival.valuation)}</div>
                      </div>
                    </div>
                  )}
                </div>

                {!defeated && rival.active && (
                  <div className="grid grid-cols-2 gap-1.5 mt-3 pt-3 border-t border-slate-100">
                    <button
                      onClick={() => onRivalMove(rival.id, 'pr')}
                      disabled={state.rivalActionCooldown > 0 || state.cash < prCost}
                      className="px-2 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 disabled:bg-slate-100 disabled:text-slate-400 text-amber-900 text-[11px] font-bold transition cursor-pointer"
                    >
                      PR Punch ({formatINR(prCost)})
                    </button>
                    <button
                      onClick={() => onRivalMove(rival.id, 'benchmark')}
                      disabled={state.rivalActionCooldown > 0 || state.cash < benchCost}
                      className="px-2 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 disabled:bg-slate-100 disabled:text-slate-400 text-indigo-800 text-[11px] font-bold transition cursor-pointer"
                    >
                      Compare ({formatINR(benchCost)})
                    </button>
                    <button
                      onClick={() => onRivalMove(rival.id, 'poach')}
                      disabled={state.rivalActionCooldown > 0 || state.cash < poachCost}
                      className="px-2 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 disabled:bg-slate-100 disabled:text-slate-400 text-rose-800 text-[11px] font-bold transition cursor-pointer"
                    >
                      Poach ({formatINR(poachCost)})
                    </button>
                    <button
                      onClick={() => onRivalMove(rival.id, 'acquire')}
                      disabled={state.cash < acquireCost}
                      className="px-2 py-1.5 rounded-lg bg-slate-900 hover:bg-emerald-700 disabled:bg-slate-100 disabled:text-slate-400 text-white text-[11px] font-bold transition cursor-pointer inline-flex items-center justify-center gap-1"
                    >
                      <Crosshair className="w-3 h-3" /> Buy ({formatINR(acquireCost)})
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Marketing Campaigns */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-amber-600" /> Growth & Marketing Campaigns
          </h2>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full tabular-nums">
            <Zap className="w-3.5 h-3.5" /> Energy: {Math.round(state.founderEnergy)}%
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {MARKETING_CAMPAIGNS.map((camp) => {
            const locked = state.act < camp.minAct;
            const canAfford = state.cash >= camp.cost && state.founderEnergy >= camp.energyCost;
            return (
              <div
                key={camp.id}
                className={`rounded-2xl border p-4 flex flex-col justify-between ${
                  locked ? 'bg-slate-50 border-slate-200/70 opacity-75' : 'bg-white border-slate-200/80 shadow-xs'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 tabular-nums">
                      ~+{camp.usersPerWeek} users/wk · {camp.durationWeeks}w
                    </span>
                    <span className="text-[11px] font-semibold text-amber-700">+{camp.hypeGain} Hype</span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm">{camp.name}</h4>
                  <p className="text-xs text-slate-500 mt-1">{camp.desc}</p>
                </div>
                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="text-xs font-bold text-slate-800 tabular-nums">
                    {camp.cost === 0 ? 'FREE' : formatINR(camp.cost)}
                    <span className="text-[10px] text-slate-400 font-medium ml-1">· −{camp.energyCost}E</span>
                  </div>
                  <button
                    onClick={() => onLaunchCampaign(camp.id)}
                    disabled={locked || !canAfford}
                    className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:bg-slate-200 disabled:text-slate-500 text-white text-xs font-bold transition cursor-pointer"
                  >
                    {locked ? `Act ${camp.minAct}` : 'Launch'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Freelance Side-Gigs */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-emerald-600" /> Side-Gig Lifeline Board
            </h2>
            <p className="text-xs text-slate-500">Quick freelance contracts to extend runway without selling equity.</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {state.gigs.map((gig) => (
            <div key={gig.id} className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] font-semibold text-slate-500">{gig.client}</span>
                  <span className="text-sm font-extrabold text-emerald-700 tabular-nums">+{formatINR(gig.payout)}</span>
                </div>
                <h4 className="font-bold text-slate-900 text-sm">{gig.title}</h4>
                <p className="text-xs text-slate-500 mt-1">{gig.desc}</p>
              </div>
              <button
                onClick={() => onTakeGig(gig.id)}
                disabled={state.founderEnergy < gig.energyCost}
                className="mt-3 w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-500 text-white text-xs font-bold transition cursor-pointer"
              >
                Complete Gig (−{gig.energyCost} Energy)
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
