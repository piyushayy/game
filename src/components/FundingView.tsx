import React from 'react';
import { Building2, CheckCircle2, CreditCard, Landmark, Lock, PieChart } from 'lucide-react';
import { FUNDING_ROUNDS, OFFICES } from '../game/data';
import { formatINR } from '../game/format';
import type { GameState } from '../game/types';
import { CapTableDonut } from './Charts';

interface FundingViewProps {
  state: GameState;
  onAcceptOffer: (roundId: string, offerId: string) => void;
  onUpgradeOffice: () => void;
  onDebt: (amount: number, mode: 'borrow' | 'repay') => void;
}

export const FundingView: React.FC<FundingViewProps> = ({
  state,
  onAcceptOffer,
  onUpgradeOffice,
  onDebt,
}) => {
  const maxDebt = Math.max(25_000, Math.round(state.valuation * 0.25));
  const borrowStep = state.act <= 1 ? 10_000 : state.act === 2 ? 50_000 : state.act === 3 ? 2_50_000 : 10_00_000;

  return (
    <div className="space-y-6">
      {/* Top Grid: Cap Table + Credit Line */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <PieChart className="w-5 h-5 text-emerald-600" /> Equity Cap Table
            </h2>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 tabular-nums">
              Board Pressure: {Math.round(state.boardPressure)}/100
            </span>
          </div>
          <CapTableDonut founderEquity={state.founderEquity} investors={state.investors} />
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2 mb-1">
              <CreditCard className="w-5 h-5 text-amber-600" /> Emergency Founder Credit Line
            </h2>
            <p className="text-xs text-slate-500">
              Survive cash crunches without dilution. Costs <strong>2.8% weekly interest</strong> until repaid.
            </p>
            <div className="grid grid-cols-2 gap-3 mt-4">
              <div className="bg-slate-50 rounded-xl p-3">
                <div className="text-[11px] text-slate-500">Current Debt</div>
                <div className="text-lg font-extrabold text-rose-600 tabular-nums">{formatINR(state.debt)}</div>
              </div>
              <div className="bg-slate-50 rounded-xl p-3">
                <div className="text-[11px] text-slate-500">Credit Limit</div>
                <div className="text-lg font-extrabold text-slate-900 tabular-nums">{formatINR(maxDebt)}</div>
              </div>
            </div>
          </div>
          <div className="flex gap-2.5 mt-4">
            <button
              onClick={() => onDebt(borrowStep, 'borrow')}
              disabled={state.debt + borrowStep > maxDebt}
              className="flex-1 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold transition cursor-pointer"
            >
              Draw {formatINR(borrowStep)}
            </button>
            <button
              onClick={() => onDebt(borrowStep, 'repay')}
              disabled={state.debt <= 0 || state.cash <= 0}
              className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold transition cursor-pointer"
            >
              Repay {formatINR(Math.min(borrowStep, state.debt || borrowStep))}
            </button>
          </div>
        </div>
      </div>

      {/* Fundraising Rounds */}
      <section>
        <div className="mb-3">
          <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Landmark className="w-5 h-5 text-indigo-600" /> Venture Fundraising Rounds
          </h2>
          <p className="text-xs text-slate-500">
            Optional! You can raise rocket fuel from investors—or stay fiercely bootstrapped to 100% equity.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FUNDING_ROUNDS.map((round) => {
            const raised = state.roundsRaised.includes(round.id);
            const unlocked = state.valuation >= round.minValuation;
            return (
              <div
                key={round.id}
                className={`rounded-2xl border p-4 ${
                  raised
                    ? 'bg-emerald-50/60 border-emerald-200'
                    : unlocked
                    ? 'bg-white border-slate-200 shadow-xs'
                    : 'bg-slate-50/80 border-slate-200/70 opacity-80'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-slate-900 text-sm">{round.name}</h3>
                    {raised && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        <CheckCircle2 className="w-3 h-3" /> Closed
                      </span>
                    )}
                  </div>
                  {!unlocked && !raised && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                      <Lock className="w-3 h-3" /> {formatINR(round.minValuation)} Val
                    </span>
                  )}
                </div>

                <div className="space-y-2.5">
                  {round.offers.map((offer) => (
                    <div key={offer.id} className="rounded-xl bg-slate-50 border border-slate-200/70 p-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-slate-900 text-xs">{offer.investorName}</span>
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
                            {offer.style}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500">{offer.firm} · {offer.perk}</div>
                        <div className="text-xs font-extrabold text-indigo-700 mt-1 tabular-nums">
                          {formatINR(offer.amount)} for {offer.equityPct}% equity
                        </div>
                      </div>
                      <button
                        onClick={() => onAcceptOffer(round.id, offer.id)}
                        disabled={raised || !unlocked}
                        className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold shrink-0 transition cursor-pointer"
                      >
                        {raised ? 'Done' : 'Sign'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Office HQ Progression */}
      <section>
        <div className="mb-3">
          <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-amber-600" /> Office HQ Expansion
          </h2>
          <p className="text-xs text-slate-500">
            Upgrade your workspace to unlock more seats, higher morale, and transform your live HQ scene!
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {OFFICES.map((off) => {
            const isCurrent = state.officeTier === off.tier;
            const isNext = state.officeTier + 1 === off.tier;
            const owned = state.officeTier > off.tier;
            const canAfford = state.cash >= off.upgradeCost;
            return (
              <div
                key={off.id}
                className={`rounded-2xl border p-3.5 flex flex-col justify-between ${
                  isCurrent
                    ? 'bg-amber-50/80 border-amber-400 ring-2 ring-amber-200/70'
                    : owned
                    ? 'bg-emerald-50/40 border-emerald-200 opacity-75'
                    : 'bg-white border-slate-200 shadow-xs'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase mb-1">
                    <span className="text-slate-500">Tier {off.tier + 1}</span>
                    {isCurrent && <span className="text-amber-800">Current</span>}
                    {owned && <span className="text-emerald-700">Outgrown</span>}
                  </div>
                  <div className="font-bold text-slate-900 text-xs">{off.name}</div>
                  <div className="text-[11px] text-slate-500">{off.location}</div>
                  <div className="mt-2 space-y-1 text-[11px] tabular-nums text-slate-700">
                    <div>Seats: <strong>{off.maxSeats}</strong></div>
                    <div>Rent: <strong>{formatINR(off.rentPerWeek)}/wk</strong></div>
                    <div>Morale: <strong className="text-emerald-700">+{off.moraleBonus}</strong></div>
                  </div>
                </div>
                {isNext ? (
                  <button
                    onClick={onUpgradeOffice}
                    disabled={!canAfford}
                    className="mt-3 w-full py-2 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:bg-slate-200 disabled:text-slate-500 text-white text-[11px] font-bold transition cursor-pointer"
                  >
                    Move In ({formatINR(off.upgradeCost)})
                  </button>
                ) : (
                  <div className="mt-3 text-center py-1.5 rounded-lg bg-slate-100 text-[10px] font-semibold text-slate-500">
                    {isCurrent ? 'Active HQ' : owned ? 'Completed' : formatINR(off.upgradeCost)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
