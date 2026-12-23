import React from 'react';
import { Coffee, Gift, GraduationCap, RefreshCw, Trash2, UserPlus, Users } from 'lucide-react';
import { ROLE_META } from '../game/data';
import { WORK } from '../game/activity';
import { getOffice } from '../game/engine';
import { formatINR } from '../game/format';
import type { GameState } from '../game/types';

interface TeamViewProps {
  state: GameState;
  onHire: (candidateId: string) => void;
  onInteractEmployee:(id:string)=>void;
  onEmployeeAction: (empId: string, action: 'bonus' | 'train' | 'rest' | 'fire') => void;
  onReroll: () => void;
  onGoUpgrade: () => void;
}

export const TeamView: React.FC<TeamViewProps> = ({
  state,
  onHire,
  onInteractEmployee,
  onEmployeeAction,
  onReroll,
  onGoUpgrade,
}) => {
  const office = getOffice(state.officeTier);
  const rerollFee = Math.round(500 * Math.pow(2.2, state.act - 1));
  const seatsFull = state.employees.length >= office.maxSeats;
  const totalPayroll = state.employees.reduce((s, e) => s + e.salaryPerWeek, 0);

  return (
    <div className="space-y-5">
      {/* Header Summary */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-600" /> Team & Talent
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Hire builders carefully—every salary hits your weekly burn immediately.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            Seats: <strong className="tabular-nums text-slate-900">{state.employees.length} / {office.maxSeats}</strong>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200/70 text-xs text-rose-800">
            Payroll: <strong className="tabular-nums">{formatINR(totalPayroll)}/wk</strong>
          </div>
          {seatsFull && state.officeTier < 4 && (
            <button
              onClick={onGoUpgrade}
              className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition cursor-pointer"
            >
              Expand Office
            </button>
          )}
        </div>
      </div>

      {/* Current Roster */}
      <section>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
          Your Team ({state.employees.length})
        </h3>
        {state.employees.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
            Right now it's just you and your laptop in {office.name}. Hire your first teammate below when cash flow allows!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {state.employees.map((emp) => {
              const role = ROLE_META[emp.role];
              const bonusCost = Math.max(1_000, Math.round(emp.salaryPerWeek * 0.75));
              const trainCost = Math.max(1_800, Math.round(emp.salaryPerWeek * 1.1));
              return (
                <div key={emp.id} className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-lg text-white font-bold shadow-xs shrink-0"
                        style={{ backgroundColor: emp.avatarHue }}
                      >
                        {role.icon}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-slate-900 text-sm">{emp.name}</span>
                          {emp.isStoryCharacter && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-pink-100 text-pink-700">
                              Core Ally
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                          <span className="font-semibold" style={{ color: role.color }}>{role.label}</span>
                          <span>·</span>
                          <span className="tabular-nums font-semibold text-slate-700">{formatINR(emp.salaryPerWeek)}/wk</span>
                        </div>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 tabular-nums">
                      Skill {emp.skill}
                    </span>
                  </div>

                  <div className="mt-2.5 text-[11px] text-slate-600 bg-slate-50 rounded-lg px-2.5 py-1.5">
                    <strong className="text-slate-800">{emp.trait.name}:</strong> {emp.trait.desc}
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 mt-3 text-[11px]">
                    {[
                      { label: 'Morale', value: emp.morale, color: '#059669' },
                      { label: 'Energy', value: emp.energy, color: '#D97706' },
                      { label: 'Loyalty', value: emp.loyalty, color: '#4F46E5' },
                    ].map((stat) => (
                      <div key={stat.label}>
                        <div className="flex justify-between mb-1">
                          <span className="text-slate-500">{stat.label}</span>
                          <span className="font-bold text-slate-800 tabular-nums">{Math.round(stat.value)}</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                          <div className="h-full transition-all" style={{ width: `${stat.value}%`, backgroundColor: stat.color }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  <button type="button" onClick={()=>onInteractEmployee(emp.id)} className="mt-3 w-full flex items-center justify-between px-3 py-2.5 border border-indigo-200 bg-indigo-50 rounded-lg text-xs font-bold text-indigo-800 hover:bg-indigo-100"><span>{emp.assignment?`${WORK[emp.assignment.kind].label} · ${Math.floor(emp.assignment.progress)}%`:'Talk & assign work'}</span><span aria-hidden="true">→</span></button>
                  <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap gap-1.5">
                    <button
                      onClick={() => onEmployeeAction(emp.id, 'bonus')}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-semibold transition cursor-pointer"
                    >
                      <Gift className="w-3 h-3" /> Bonus ({formatINR(bonusCost)})
                    </button>
                    <button
                      onClick={() => onEmployeeAction(emp.id, 'train')}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-semibold transition cursor-pointer"
                    >
                      <GraduationCap className="w-3 h-3" /> Train ({formatINR(trainCost)})
                    </button>
                    <button
                      onClick={() => onEmployeeAction(emp.id, 'rest')}
                      disabled={Boolean(emp.assignment)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 text-[11px] font-semibold transition cursor-pointer"
                    >
                      <Coffee className="w-3 h-3" /> Recovery week
                    </button>
                    <button
                      onClick={() => onEmployeeAction(emp.id, 'fire')}
                      className="ml-auto inline-flex items-center gap-1 px-2 py-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 text-[11px] font-semibold transition cursor-pointer"
                      title="Let go (1 wk severance)"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Candidate Hiring Pool */}
      <section>
        <div className="flex items-center justify-between mb-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Hiring Pool (Open Applicants)
          </h3>
          <button
            onClick={onReroll}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh Pool ({formatINR(rerollFee)})
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {state.candidates.map((cand) => {
            const role = ROLE_META[cand.role];
            const canAfford = state.cash >= cand.salaryPerWeek;
            return (
              <div key={cand.id} className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold"
                      style={{ backgroundColor: role.bg, color: role.color }}
                    >
                      {role.icon} {role.label}
                    </span>
                    <span className="text-xs font-extrabold text-slate-800 tabular-nums">Lv {cand.skill}</span>
                  </div>
                  <div className="font-bold text-slate-900 text-sm">{cand.name}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{role.perk}</div>
                  <div className="mt-2.5 text-[11px] bg-slate-50 rounded-lg px-2.5 py-1.5 text-slate-600">
                    <strong className="text-slate-800">{cand.trait.name}:</strong> {cand.trait.desc}
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-100">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="text-slate-500">Salary</span>
                    <span className="font-extrabold text-slate-900 tabular-nums">{formatINR(cand.salaryPerWeek)}/wk</span>
                  </div>
                  <button
                    onClick={() => onHire(cand.id)}
                    disabled={!canAfford || seatsFull}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold transition cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    {seatsFull ? 'Office Full' : !canAfford ? 'Low Cash' : 'Hire'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
