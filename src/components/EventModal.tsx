import React, { useState, useEffect, useRef } from 'react';
import { AlertTriangle, Sparkles } from 'lucide-react';
import { formatINR } from '../game/format';
import type { StoryChoice, StoryEvent } from '../game/types';

interface EventModalProps {
  event: StoryEvent;
  cash: number;
  onChoose: (choice: StoryChoice) => void;
}

export const EventModal: React.FC<EventModalProps> = ({ event, cash, onChoose }) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  useEffect(() => { dialogRef.current?.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus(); }, [event.id]);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [event.id]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-xs">
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={event.title} className="w-full max-w-xl max-h-[90dvh] overflow-y-auto bg-white rounded-3xl shadow-2xl border border-slate-200/80 animate-modal-in">
        {/* Top Banner */}
        <div
          className="px-6 py-4 flex items-center gap-3.5 text-white"
          style={{
            background: event.isUrgent
              ? 'linear-gradient(135deg, #991B1B, #DC2626)'
              : `linear-gradient(135deg, #0F172A, ${event.speakerColor})`,
          }}
        >
          <div className="w-16 h-16 rounded-2xl bg-white/18 backdrop-blur-xs flex items-center justify-center text-2xl shadow-md ring-2 ring-white/30 shrink-0 overflow-hidden">
            {event.speakerAvatar && !imgError ? (
              <img
                src={event.speakerAvatar}
                alt={event.speaker}
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              event.speakerEmoji
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-white/80">
              {event.isUrgent ? (
                <>
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-300" /> Urgent Decision · Act {event.act}
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Story Moment · Act {event.act}
                </>
              )}
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold leading-tight truncate">{event.title}</h2>
            <p className="text-xs text-white/85 truncate">
              {event.speaker} · {event.speakerRole}
            </p>
          </div>
        </div>

        {/* Body Dialogue */}
        <div className="p-6">
          <div className="space-y-3 text-sm text-slate-700 leading-relaxed mb-6">
            {event.body.split('\n\n').map((para, i) => (
              <p
                key={i}
                dangerouslySetInnerHTML={{
                  __html: para
                    .replace(/\*\*(.+?)\*\*/g, '<strong class="text-slate-900 font-bold">$1</strong>')
                    .replace(/\*(.+?)\*/g, '<em class="text-slate-800 italic">$1</em>'),
                }}
              />
            ))}
          </div>

          {/* Choices */}
          <div className="space-y-2.5">
            {event.choices.map((ch) => {
              const cannotAfford = Boolean(ch.costCash && cash < ch.costCash);
              return (
                <button
                  key={ch.id}
                  onClick={() => onChoose(ch)}
                  disabled={cannotAfford}
                  className="w-full text-left rounded-2xl border-2 border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/40 disabled:opacity-55 disabled:hover:border-slate-200 disabled:hover:bg-white p-3.5 transition-all group cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-bold text-slate-900 text-sm group-hover:text-indigo-800">
                        {ch.label}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">{ch.hint}</div>
                    </div>
                    {cannotAfford && ch.costCash && (
                      <span className="text-[11px] font-bold text-rose-600 shrink-0 tabular-nums">
                        Need {formatINR(ch.costCash)}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {ch.effectsPreview.map((eff) => (
                      <span
                        key={eff}
                        className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700"
                      >
                        {eff}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-slate-400 text-center mt-4">
            Simulation paused while you decide.
          </p>
        </div>
      </div>
    </div>
  );
};
