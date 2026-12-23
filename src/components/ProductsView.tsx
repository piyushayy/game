import React from 'react';
import { Bug, CheckCircle2, Cpu, Layers, Lock, Plus, Sparkles, Wrench } from 'lucide-react';
import { RESEARCH_UPGRADES } from '../game/data';
import { getSector } from '../game/engine';
import { formatINR, formatNumber } from '../game/format';
import type { GameState, ProductFocus } from '../game/types';

interface ProductsViewProps {
  state: GameState;
  onSetFocus: (productId: string, focus: ProductFocus) => void;
  onSetPrice: (productId: string, mult: number) => void;
  onStartProduct: (tier: number) => void;
  onBuyResearch: (upgradeId: string) => void;
}

export const ProductsView: React.FC<ProductsViewProps> = ({
  state,
  onSetFocus,
  onSetPrice,
  onStartProduct,
  onBuyResearch,
}) => {
  const sector = getSector(state.sectorId);
  const ownedTiers = state.products.map((p) => p.tier);
  const nextIdeas = sector.productIdeas.filter((idea) => !ownedTiers.includes(idea.tier));

  return (
    <div className="space-y-6">
      {/* Active Product Lineup */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-600" /> Product Portfolio
            </h2>
            <p className="text-xs text-slate-500">
              Balance shipping speed, bug stability, UX polish, and pricing power against rivals.
            </p>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-700">
            {sector.icon} {sector.name}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {state.products.map((prod) => {
            const effectiveMonthlyPrice = Math.round(prod.baseArpu * prod.priceMultiplier);
            return (
              <div key={prod.id} className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                        Tier {prod.tier}
                      </span>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                          prod.launched ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {prod.launched ? 'Live' : 'In Build'}
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900 mt-1.5">{prod.name}</h3>
                    <p className="text-xs text-slate-500">{prod.desc}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs text-slate-400">Weekly Rev</div>
                    <div className="text-base font-extrabold text-emerald-700 tabular-nums">
                      {formatINR(prod.weeklyRevenue)}
                    </div>
                  </div>
                </div>

                {!prod.launched ? (
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="font-semibold text-slate-600">MVP Build Progress</span>
                      <span className="font-extrabold text-indigo-700 tabular-nums">{Math.round(prod.progress)}%</span>
                    </div>
                    <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-300"
                        style={{ width: `${prod.progress}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Live Metrics */}
                    <div className="grid grid-cols-4 gap-2 text-center">
                      <div className="bg-slate-50 rounded-xl p-2">
                        <div className="text-[10px] text-slate-500">Users</div>
                        <div className="text-xs font-extrabold text-slate-900 tabular-nums">{formatNumber(prod.users)}</div>
                      </div>
                      <div className="bg-slate-50 rounded-xl p-2">
                        <div className="text-[10px] text-slate-500">Quality</div>
                        <div className="text-xs font-extrabold text-indigo-700 tabular-nums">{Math.round(prod.quality)}</div>
                      </div>
                      <div className="bg-slate-50 rounded-xl p-2">
                        <div className="text-[10px] text-slate-500">UX</div>
                        <div className="text-xs font-extrabold text-pink-700 tabular-nums">{Math.round(prod.ux)}</div>
                      </div>
                      <div className={`rounded-xl p-2 ${prod.bugs > 40 ? 'bg-rose-50' : 'bg-slate-50'}`}>
                        <div className="text-[10px] text-slate-500">Bugs</div>
                        <div className={`text-xs font-extrabold tabular-nums ${prod.bugs > 40 ? 'text-rose-600' : 'text-slate-900'}`}>
                          {Math.round(prod.bugs)}%
                        </div>
                      </div>
                    </div>

                    {/* Focus Selector */}
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                        Weekly Engineering Focus
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {(
                          [
                            { id: 'features', label: 'Features', icon: Sparkles },
                            { id: 'bugs', label: 'Fix Bugs', icon: Bug },
                            { id: 'ux', label: 'Polish UX', icon: Wrench },
                          ] as const
                        ).map((f) => {
                          const Icon = f.icon;
                          const active = prod.focus === f.id;
                          return (
                            <button
                              key={f.id}
                              onClick={() => onSetFocus(prod.id, f.id)}
                              className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                                active
                                  ? 'bg-slate-900 text-white border-slate-900'
                                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                              }`}
                            >
                              <Icon className="w-3.5 h-3.5" /> {f.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Pricing Slider */}
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-semibold text-slate-600">Pricing Strategy</span>
                        <span className="font-bold text-slate-900 tabular-nums">
                          ₹{effectiveMonthlyPrice}/mo ({prod.priceMultiplier.toFixed(1)}×) · Churn {(prod.weeklyChurn * 100).toFixed(1)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0.5}
                        max={2.0}
                        step={0.1}
                        value={prod.priceMultiplier}
                        onChange={(e) => onSetPrice(prod.id, parseFloat(e.target.value))}
                        className="w-full accent-indigo-600 cursor-pointer"
                      />
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>Aggressive (0.5×)</span>
                        <span>Fair Market (1.0×)</span>
                        <span>Premium (2.0×)</span>
                      </div>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Expand Next Tier Products */}
      {nextIdeas.length > 0 && (
        <section>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
            Next Product Launches
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {nextIdeas.map((idea) => {
              const unlocked = state.valuation >= idea.unlockVal;
              const canAfford = state.cash >= idea.devCost;
              return (
                <div
                  key={idea.tier}
                  className={`rounded-2xl border p-4 flex flex-col justify-between ${
                    unlocked ? 'bg-white border-slate-200 shadow-xs' : 'bg-slate-50/80 border-slate-200/60 opacity-80'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        Tier {idea.tier}
                      </span>
                      {!unlocked && <Lock className="w-3.5 h-3.5 text-slate-400" />}
                    </div>
                    <h4 className="font-bold text-slate-900 text-sm">{idea.name}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">{idea.desc}</p>
                    <div className="text-[11px] font-semibold text-indigo-700 mt-2 tabular-nums">
                      Est. ARPU: ₹{idea.baseArpu}/mo
                    </div>
                  </div>
                  <button
                    onClick={() => onStartProduct(idea.tier)}
                    disabled={!unlocked || !canAfford}
                    className="mt-3 w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-500 text-white text-xs font-bold transition cursor-pointer"
                  >
                    {!unlocked ? (
                      <>Unlocks at {formatINR(idea.unlockVal)} Val</>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" /> Start Build ({formatINR(idea.devCost)})
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* R&D Tech Tree */}
      <section>
        <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2 mb-3">
          <Cpu className="w-5 h-5 text-emerald-600" /> R&D & Infrastructure Upgrades
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {RESEARCH_UPGRADES.map((up) => {
            const owned = state.researchedIds.includes(up.id);
            const locked = state.act < up.minAct;
            const canAfford = state.cash >= up.cost;
            return (
              <div
                key={up.id}
                className={`rounded-2xl border p-4 flex flex-col justify-between ${
                  owned
                    ? 'bg-emerald-50/70 border-emerald-200'
                    : locked
                    ? 'bg-slate-50 border-slate-200/70 opacity-75'
                    : 'bg-white border-slate-200 shadow-xs'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {up.effectLabel}
                    </span>
                    {owned && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm">{up.name}</h4>
                  <p className="text-xs text-slate-500 mt-1">{up.desc}</p>
                </div>
                <button
                  onClick={() => onBuyResearch(up.id)}
                  disabled={owned || locked || !canAfford}
                  className={`mt-3 w-full py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    owned
                      ? 'bg-emerald-100 text-emerald-800 cursor-default'
                      : 'bg-slate-900 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-500 text-white'
                  }`}
                >
                  {owned ? 'Unlocked' : locked ? `Act ${up.minAct} Required` : `Unlock (${formatINR(up.cost)})`}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
