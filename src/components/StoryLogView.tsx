import React from 'react';
import { BookOpen, CheckCircle2, Flag, Sparkles, Trophy } from 'lucide-react';
import { ACHIEVEMENTS } from '../game/achievements';
import { ACT_META } from '../game/data';
import { formatINR } from '../game/format';
import type { GameState } from '../game/types';

const FLAG_LABELS: Record<string, { label: string; tone: string }> = {
  sprint_starter: { label: 'First-Week Coder', tone: 'bg-indigo-100 text-indigo-800' },
  public_builder: { label: 'Build-in-Public Voice', tone: 'bg-amber-100 text-amber-800' },
  cash_cautious: { label: 'Runway Disciplined', tone: 'bg-emerald-100 text-emerald-800' },
  helped_meera: { label: 'Meera Loyalist', tone: 'bg-pink-100 text-pink-800' },
  roasted_vicky: { label: 'Receipt Dropper', tone: 'bg-orange-100 text-orange-800' },
  silent_builder: { label: 'Quiet Execution', tone: 'bg-slate-200 text-slate-800' },
  angel_kavita: { label: 'Kavita’s Backing', tone: 'bg-indigo-100 text-indigo-800' },
  bootstrapped: { label: 'Bootstrapped Pride', tone: 'bg-emerald-100 text-emerald-800' },
  customer_first: { label: 'Customer Champion', tone: 'bg-emerald-100 text-emerald-800' },
  anti_discount: { label: 'Craft Over Discounts', tone: 'bg-sky-100 text-sky-800' },
  transparent_leader: { label: 'Blameless Postmortem', tone: 'bg-emerald-100 text-emerald-800' },
  ethical_data: { label: 'Privacy Steward', tone: 'bg-emerald-100 text-emerald-800' },
  dark_growth: { label: 'Data Shortcut Taken', tone: 'bg-rose-100 text-rose-800' },
  people_first: { label: 'People-First Culture', tone: 'bg-amber-100 text-amber-800' },
  compliance_leader: { label: 'Audit Gold Standard', tone: 'bg-indigo-100 text-indigo-800' },
  rejected_buyout: { label: 'Unicorn Conviction', tone: 'bg-purple-100 text-purple-800' },
};

export const StoryLogView: React.FC<{ state: GameState }> = ({ state }) => {
  return (
    <div className="space-y-6">
      {/* 5-Act Arc Map */}
      <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
        <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-amber-500" /> The Five-Act Founder Storyline
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {([1, 2, 3, 4, 5] as const).map((actNum) => {
            const meta = ACT_META[actNum];
            const done = state.act > actNum;
            const current = state.act === actNum;
            return (
              <div
                key={actNum}
                className={`rounded-2xl border p-3.5 transition ${
                  current
                    ? 'bg-indigo-50/70 border-indigo-400 ring-2 ring-indigo-100'
                    : done
                    ? 'bg-emerald-50/60 border-emerald-200'
                    : 'bg-slate-50 border-slate-200/70 opacity-70'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                    Act {actNum}
                  </span>
                  {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                  {current && <span className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse" />}
                </div>
                <div className="text-xs font-extrabold text-slate-900 leading-snug">
                  {meta.title.replace(/^Act [IV]+ · /, '')}
                </div>
                <p className="text-[11px] text-slate-500 mt-1 leading-snug">{meta.subtitle}</p>
                <div className="mt-2 text-[10px] font-bold text-slate-600 tabular-nums">
                  Goal: {formatINR(meta.targetVal)}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Achievements Trophy Shelf */}
      <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-500" /> Founder Achievements
          </h3>
          <span className="text-xs font-bold text-slate-600 tabular-nums">
            {(state.unlockedAchievementIds || []).length} / {ACHIEVEMENTS.length} Unlocked
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = (state.unlockedAchievementIds || []).includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`rounded-xl border p-3 transition ${
                  unlocked
                    ? 'bg-amber-50/70 border-amber-200'
                    : 'bg-slate-50 border-slate-200/70 opacity-60 grayscale'
                }`}
              >
                <div className="text-xl mb-1">{ach.icon}</div>
                <div className="text-xs font-extrabold text-slate-900 leading-tight">{ach.title}</div>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{ach.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Earned Story Flags */}
      <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
        <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2 mb-3">
          <Flag className="w-4 h-4 text-indigo-600" /> Defining Decisions & Story Flags
        </h3>
        {state.storyFlags.length === 0 ? (
          <p className="text-xs text-slate-500">Your defining choices will appear here as the story unfolds.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {state.storyFlags.map((flag) => {
              const meta = FLAG_LABELS[flag] || { label: flag.replace(/_/g, ' '), tone: 'bg-slate-100 text-slate-700' };
              return (
                <span key={flag} className={`px-3 py-1 rounded-full text-xs font-bold ${meta.tone}`}>
                  {meta.label}
                </span>
              );
            })}
          </div>
        )}
      </section>

      {/* Decision Archive */}
      <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
        <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2 mb-4">
          <BookOpen className="w-4 h-4 text-emerald-600" /> Founder Chronicle Log
        </h3>
        {state.storyLog.length === 0 ? (
          <p className="text-xs text-slate-500">No story scenes resolved yet.</p>
        ) : (
          <div className="space-y-3">
            {state.storyLog.map((entry, idx) => (
              <div key={`${entry.eventId}_${idx}`} className="border-l-2 border-indigo-400 pl-4 py-1">
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                  <span className="font-bold text-indigo-700 tabular-nums">Week {entry.week}</span>
                  <span>·</span>
                  <span>Act {entry.act}</span>
                  <span>·</span>
                  <span className="font-semibold text-slate-700">{entry.speaker}</span>
                </div>
                <div className="font-bold text-slate-900 text-sm mt-0.5">{entry.title}</div>
                <div className="text-xs text-emerald-700 font-semibold mt-0.5">Chose: “{entry.choiceLabel}”</div>
                <p className="text-xs text-slate-600 mt-0.5">{entry.summary}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
