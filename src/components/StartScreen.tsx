import React, { useEffect, useRef, useState } from 'react';
import { createNewGame } from '../game/engine';
import { makeOfficeMap, WIDTH, HEIGHT } from '../game/world/map';
import { renderRoom } from '../game/world/render';
import { ArrowRight, Play, Sparkles, TrendingUp, Users, Building2 } from 'lucide-react';
import { SECTORS } from '../game/data';
import type { SectorId } from '../game/types';

interface StartScreenProps {
  hasSave: boolean;
  onStart: (companyName: string, founderName: string, sectorId: SectorId) => void;
  onContinue: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({ hasSave, onStart, onContinue }) => {
  const [companyName, setCompanyName] = useState('ChaiStack');
  const [founderName, setFounderName] = useState('Aanya');
  const [sectorId, setSectorId] = useState<SectorId>('saas');
  const previewRef = useRef<HTMLCanvasElement>(null);
  useEffect(()=>{const ctx=previewRef.current?.getContext("2d");if(ctx){const map=makeOfficeMap(0);renderRoom(ctx,map,createNewGame("ChaiStack","Founder","saas"),map.spawn,[],undefined,0,false,1);}},[]);

  const selected = SECTORS.find((s) => s.id === sectorId) || SECTORS[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStart(companyName, founderName, sectorId);
  };

  return (
    <div className="min-h-screen bg-[#F6F3EC] flex flex-col items-center justify-center px-4 py-10 relative overflow-hidden">
      {/* Subtle warm editorial background shapes */}
      <div className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-amber-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-indigo-200/35 blur-3xl" />

      <div className="max-w-4xl w-full relative z-10">
        {/* Header Hero */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-amber-200 shadow-xs text-amber-800 text-xs font-semibold tracking-wide uppercase mb-4">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            Koramangala PG Room · Bengaluru
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
            Startup Tycoon
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-amber-600 via-emerald-600 to-indigo-600 mt-1">
              ₹10,000 to Unicorn
            </span>
          </h1>
          <p className="mt-3 text-slate-600 max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
            Start in a cramped PG room with one laptop, cutting chai, and <strong className="text-slate-900">₹10,000</strong>.
            Walk around your office, work at real stations, build your team and ship products. Every business decision shapes your legacy.
          </p>
        </div>

        {/* Main Setup Card */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl shadow-xl shadow-slate-900/5 border border-slate-200/80 overflow-hidden"
        >
          {(
            <div className="relative h-44 sm:h-56 w-full overflow-hidden bg-slate-900">
              <canvas ref={previewRef} width={WIDTH} height={HEIGHT} className="w-full h-full object-cover object-center [image-rendering:pixelated]" aria-label="Preview of the playable 2D startup office" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-900/20 to-transparent flex items-end p-5">
                <div className="flex flex-wrap items-center justify-between w-full gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-200">
                    Act I · Room 304, Koramangala
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-sm text-white text-[11px] font-bold tabular-nums border border-white/25">
                    Starting Balance: ₹10,000
                  </span>
                </div>
              </div>
            </div>
          )}
          <div className="p-6 sm:p-8">
          <div className="grid sm:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Startup Name
              </label>
              <input
                type="text"
                maxLength={24}
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. ChaiStack"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15 outline-none text-sm font-semibold text-slate-900 transition"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Founder Name
              </label>
              <input
                type="text"
                maxLength={24}
                value={founderName}
                onChange={(e) => setFounderName(e.target.value)}
                placeholder="Your name"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15 outline-none text-sm font-semibold text-slate-900 transition"
              />
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
              Choose Your Arena
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
              {SECTORS.map((sec) => {
                const active = sec.id === sectorId;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => setSectorId(sec.id)}
                    className={`text-left rounded-2xl p-3 border-2 transition-all cursor-pointer ${
                      active
                        ? 'border-indigo-600 bg-indigo-50/70 shadow-sm'
                        : 'border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-2xl mb-1.5">{sec.icon}</div>
                    <div className="text-sm font-bold text-slate-900">{sec.name}</div>
                    <div className="text-[11px] text-slate-500 leading-snug mt-0.5">{sec.tagline}</div>
                  </button>
                );
              })}
            </div>

            <div className="mt-3 rounded-xl bg-amber-50/80 border border-amber-200/80 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-amber-900">
                <strong>Starter MVP:</strong> {selected.starterProduct} — {selected.starterDesc}
              </span>
              <span className="font-semibold text-amber-800 tabular-nums">
                {selected.valuationMultiple}× Rev Multiple · ₹{selected.baseArpu}/mo ARPU
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-slate-100">
            <div className="flex flex-wrap gap-4 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-600" /> 5-Act Storyline
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-indigo-600" /> 3 AI Rivals
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-amber-600" /> 5 Office Tiers
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              {hasSave && (
                <button
                  type="button"
                  onClick={onContinue}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold transition cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-slate-700" />
                  Continue Save
                </button>
              )}
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-indigo-700 text-white text-sm font-bold shadow-md shadow-slate-900/15 transition cursor-pointer"
              >
                Start with ₹10,000
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
          </div>
        </form>
      </div>
    </div>
  );
};
