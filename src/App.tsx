import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Landmark,
  Layers,
  LayoutDashboard,
  ListChecks,
  Sparkles,
  Swords,
  Users,
  X,
} from 'lucide-react';
import { playSfx } from './game/audio';
import { assignEmployeeWork, cancelEmployeeWork, checkInEmployee, claimMission } from './game/activity';
import { EmployeeDialog } from './components/EmployeeDialog';
import { MissionsView } from './components/MissionsView';
import {
  acceptFundingOffer,
  advanceWeek,
  applyStoryChoice,
  buyResearch,
  createNewGame,
  employeeAction,
  hireEmployee,
  hustleFounderSprint,
  hydrateSavedState,
  launchCampaign,
  manageDebt,
  rerollCandidates,
  rivalMove,
  setProductFocus,
  setProductPrice,
  startNewProduct,
  takeGig,
  upgradeOffice,
} from './game/engine';
import { clearSavedGame, hasSavedGame, loadGameRaw, saveGame } from './game/storage';
import type { GameState, GameTab, ProductFocus, RivalCompany, SectorId, StoryChoice } from './game/types';
import { DashboardView } from './components/DashboardView';
import type { OfficePosition } from './components/OfficeScene';
import { EndingModal } from './components/EndingModal';
import { EventModal } from './components/EventModal';
import { FundingView } from './components/FundingView';
import { MarketView } from './components/MarketView';
import { ProductsView } from './components/ProductsView';
import { StartScreen } from './components/StartScreen';
import { StoryLogView } from './components/StoryLogView';
import { TeamView } from './components/TeamView';
import { TopBar } from './components/TopBar';

const NAV_ITEMS: Array<{ id: GameTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Playable HQ', icon: LayoutDashboard },
  { id: 'team', label: 'Team', icon: Users },
  { id: 'products', label: 'Products & R&D', icon: Layers },
  { id: 'market', label: 'Market & Rivals', icon: Swords },
  { id: 'funding', label: 'Funding & HQ', icon: Landmark },
  { id: 'missions', label: 'Missions', icon: ListChecks },
  { id: 'story', label: 'Story Log', icon: BookOpen },
];

export default function App() {
  const [state, setState] = useState<GameState | null>(null);
  const [saveExists, setSaveExists] = useState<boolean>(() => hasSavedGame());
  const toastTimerRef = useRef<number | null>(null);
  const stateRef = useRef<GameState | null>(null);
  const officePositionRef = useRef<OfficePosition>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const [employeeId,setEmployeeId] = useState<string|null>(null);
  const selectedEmployee = state?.employees.find(e=>e.id===employeeId);
  const employeeOpen=Boolean(selectedEmployee&&!state?.pendingEvent&&!state?.ending);
  useEffect(() => { if (shellRef.current) shellRef.current.inert = Boolean(state?.pendingEvent || state?.ending || employeeOpen); }, [Boolean(state?.pendingEvent), Boolean(state?.ending), employeeOpen]);
  const replaceState = (next: GameState | null) => { stateRef.current = next; setState(next); };

  // Single transaction per user action, including in React Strict Mode.
  const commit = (updater: (prev: GameState) => GameState, sfx?: Parameters<typeof playSfx>[0] | ((prev: GameState,next: GameState)=>Parameters<typeof playSfx>[0] | undefined), autosave = true) => {
    const prev = stateRef.current;
    if (!prev) return;
    const next = updater(prev);
    if (next === prev) return;
    replaceState(next);
    const sound = typeof sfx === 'function' ? sfx(prev,next) : sfx;
    if (sound) playSfx(sound, next.soundEnabled);
    if (autosave) saveGame(next);
  };

  const openEmployee=(id:string)=>{const current=stateRef.current;if(!current||current.pendingEvent||current.ending||!current.employees.some(e=>e.id===id))return;commit(p=>({...p,speed:0}));setEmployeeId(id);};
  const stepWeek = (manual = true) => commit(advanceWeek, (prev,next) => {
    if (next.pendingEvent && !prev.pendingEvent) return next.pendingEvent.isUrgent ? 'crisis' : 'event';
    if (next.ending && !prev.ending) return next.ending.type === 'bankrupt' ? 'bad' : 'fanfare';
    if (next.act > prev.act) return 'levelup';
    if (prev.products[0] && !prev.products[0].launched && next.products[0]?.launched) return 'launch';
    return manual ? 'click' : undefined;
  });

  // Auto-dismiss toast after 3.2s
  useEffect(() => {
    if (!state?.toast) return;
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      commit((prev) => ({ ...prev, toast: null }), undefined, false);
    }, 3200);
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, [state?.toast?.id]);

  // Simulation tick timer
  useEffect(() => {
    if (!state || !state.started || state.speed === 0 || state.pendingEvent || state.ending || employeeOpen) return;
    const ms = state.speed === 1 ? 3000 : state.speed === 2 ? 1500 : 750;
    const timer = window.setInterval(() => {
      const current = stateRef.current;
      if (current && current.speed > 0 && !current.pendingEvent && !current.ending) stepWeek(false);
    }, ms);
    return () => window.clearInterval(timer);
  }, [state?.started, state?.speed, Boolean(state?.pendingEvent), Boolean(state?.ending), employeeOpen]);

  // Spacebar pause/resume shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!state?.started || state.pendingEvent || state.ending || employeeOpen) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLButtonElement || e.target instanceof HTMLSelectElement || e.repeat) return;
      if (e.code === 'Space') {
        e.preventDefault();
        commit((prev) => ({ ...prev, speed: prev.speed === 0 ? 1 : 0 }));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [state?.started, Boolean(state?.pendingEvent), Boolean(state?.ending), employeeOpen]);

  const handleStart = (companyName: string, founderName: string, sectorId: SectorId) => {
    if (hasSavedGame() && !window.confirm("Start a new company? This will replace your current saved run.")) return;
    const fresh = createNewGame(companyName, founderName, sectorId);
    saveGame(fresh);
    setSaveExists(true);
    officePositionRef.current = null;
    setEmployeeId(null);
    replaceState(fresh);
    playSfx('event', true);
  };

  const handleContinue = () => {
    const raw = loadGameRaw();
    if (!raw) return;
    const restored = hydrateSavedState(raw);
    officePositionRef.current = null;
    setEmployeeId(null);
    replaceState(restored);
    playSfx('click', restored.soundEnabled);
  };

  const handleReset = () => {
    if (!window.confirm('Start a brand new run with ₹10,000? Your current save will be cleared.')) return;
    clearSavedGame();
    setSaveExists(false);
    officePositionRef.current = null;
    setEmployeeId(null);
    replaceState(null);
  };

  if (!state) {
    return <StartScreen hasSave={saveExists} onStart={handleStart} onContinue={handleContinue} />;
  }

  return (
    <div className="min-h-screen bg-[#e9e5dc] text-slate-900 flex flex-col">
      <div ref={shellRef} className="flex flex-col flex-1 min-w-0">
      <TopBar
        state={state}
        onSetSpeed={(speed) => commit((p) => ({ ...p, speed }), 'click')}
        onStepWeek={stepWeek}
        onToggleSound={() => commit((p) => ({ ...p, soundEnabled: !p.soundEnabled }))}
        onSave={() => {
          const ok = saveGame(state);
          commit(
            (p) => ({
              ...p,
              toast: { id: `${Date.now()}`, text: ok ? 'Progress saved to browser!' : 'Could not save.', tone: ok ? 'good' : 'warn' },
            }),
            ok ? 'click' : 'bad'
          );
        }}
        onReset={handleReset}
      />

      {/* Main Layout */}
      <div className="max-w-[1440px] w-full mx-auto px-3 sm:px-5 py-5 flex-1 flex flex-col lg:flex-row gap-5 pb-24 lg:pb-8">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col w-56 shrink-0 gap-1.5 sticky top-20 self-start">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = state.activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => commit((p) => ({ ...p, activeTab: item.id }), 'click')}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition text-left cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-white hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}

          <div className="mt-4 rounded-2xl bg-white border border-slate-200/80 p-3.5 text-xs space-y-2 shadow-xs">
            <div className="font-bold text-slate-800">Founder Tip</div>
            <p className="text-slate-500 leading-relaxed">
              {state.act === 1
                ? 'Move with WASD or arrows. Press E at a workstation, or click a station. Use Code Sprint and Side-Gigs early so your first ₹10,000 lasts until launch!'
                : state.act === 2
                ? 'Balance pricing carefully—higher quality & UX let you charge more without losing users.'
                : 'Upgrade R&D and watch rival burn rates. Profitable growth wins the endgame.'}
            </p>
          </div>
        </aside>

        {/* Active View */}
        <main className="flex-1 min-w-0">
          {state.actBanner && (
            <div className="mb-4 rounded-2xl bg-gradient-to-r from-amber-500 via-emerald-600 to-indigo-600 text-white p-4 shadow-md flex items-center justify-between gap-3 animate-modal-in">
              <div className="flex items-center gap-3">
                <Sparkles className="w-6 h-6 text-amber-200 shrink-0" />
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-white/85">Chapter Unlocked</div>
                  <div className="font-extrabold text-base">{state.actBanner.title}</div>
                  <div className="text-xs text-white/90">{state.actBanner.subtitle}</div>
                </div>
              </div>
              <button
                onClick={() => commit((p) => ({ ...p, actBanner: null }))}
                className="p-1.5 rounded-lg hover:bg-white/20 transition cursor-pointer"
                aria-label="Dismiss banner"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {state.activeTab === 'overview' && (
            <DashboardView
              state={state}
              positionRef={officePositionRef}
              onStepWeek={stepWeek}
              onInteractEmployee={openEmployee}
              dialogOpen={employeeOpen}
              onHustle={() => commit((p) => hustleFounderSprint(p), 'coin', true)}
              onNavigate={(tab) => commit((p) => ({ ...p, activeTab: tab }), 'click')}
              onTakeGig={(id) => commit((p) => takeGig(p, id), 'coin', true)}
            />
          )}

          {state.activeTab === 'team' && (
            <TeamView
              state={state}
              onInteractEmployee={openEmployee}
              onHire={(id) => commit((p) => hireEmployee(p, id), 'hire', true)}
              onEmployeeAction={(id, action) => commit((p) => employeeAction(p, id, action), action === 'fire' ? 'bad' : 'click', true)}
              onReroll={() => commit((p) => rerollCandidates(p), 'click')}
              onGoUpgrade={() => commit((p) => ({ ...p, activeTab: 'funding' }), 'click')}
            />
          )}

          {state.activeTab === 'products' && (
            <ProductsView
              state={state}
              onSetFocus={(id, focus: ProductFocus) => commit((p) => setProductFocus(p, id, focus), 'click')}
              onSetPrice={(id, mult) => commit((p) => setProductPrice(p, id, mult))}
              onStartProduct={(tier) => commit((p) => startNewProduct(p, tier), 'launch', true)}
              onBuyResearch={(id) => commit((p) => buyResearch(p, id), 'levelup', true)}
            />
          )}

          {state.activeTab === 'market' && (
            <MarketView
              state={state}
              onLaunchCampaign={(id) => commit((p) => launchCampaign(p, id), 'coin', true)}
              onTakeGig={(id) => commit((p) => takeGig(p, id), 'coin', true)}
              onRivalMove={(rivalId: RivalCompany['id'], move) =>
                commit((p) => rivalMove(p, rivalId, move), move === 'acquire' ? 'fanfare' : 'click', true)
              }
            />
          )}

          {state.activeTab === 'funding' && (
            <FundingView
              state={state}
              onAcceptOffer={(roundId, offerId) => commit((p) => acceptFundingOffer(p, roundId, offerId), 'levelup', true)}
              onUpgradeOffice={() => commit((p) => upgradeOffice(p), 'launch', true)}
              onDebt={(amount, mode) => commit((p) => manageDebt(p, amount, mode), mode === 'repay' ? 'coin' : 'click', true)}
            />
          )}

          {state.activeTab === 'missions' && <MissionsView state={state} onClaim={id=>commit(p=>claimMission(p,id),'coin')} />}
          {state.activeTab === 'story' && <StoryLogView state={state} />}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-1 py-1.5 flex justify-around">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = state.activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => commit((p) => ({ ...p, activeTab: item.id }), 'click')}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-bold transition cursor-pointer ${
                active ? 'text-indigo-700' : 'text-slate-500'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label.split(' ')[0]}</span>
            </button>
          );
        })}
      </nav>

      </div>

      {/* Toast Notification */}
      {state.toast && (
        <div className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-40 animate-modal-in">
          <div
            className={`px-4 py-2.5 rounded-2xl shadow-lg text-xs font-bold border max-w-xs ${
              state.toast.tone === 'good'
                ? 'bg-emerald-900 text-emerald-50 border-emerald-700'
                : state.toast.tone === 'warn'
                ? 'bg-amber-900 text-amber-50 border-amber-700'
                : state.toast.tone === 'bad'
                ? 'bg-rose-900 text-rose-50 border-rose-700'
                : 'bg-slate-900 text-white border-slate-700'
            }`}
          >
            {state.toast.text}
          </div>
        </div>
      )}

      {employeeOpen&&selectedEmployee&&<EmployeeDialog key={selectedEmployee.id} state={state} employee={selectedEmployee} onClose={()=>setEmployeeId(null)} onAssign={(kind,productId)=>commit(p=>assignEmployeeWork(p,selectedEmployee.id,kind,productId),'click')} onCancel={()=>commit(p=>cancelEmployeeWork(p,selectedEmployee.id),'click')} onCheckIn={()=>commit(p=>checkInEmployee(p,selectedEmployee.id),'click')}/>}

      {/* Story Decision Modal */}
      {state.pendingEvent && (
        <EventModal
          event={state.pendingEvent}
          cash={state.cash}
          onChoose={(choice: StoryChoice) => commit((prev) => applyStoryChoice(prev, choice), (_,next) => next.ending ? 'fanfare' : 'click')}
        />
      )}

      {/* Ending Epilogue Modal */}
      {state.ending && (
        <EndingModal
          state={state}
          onEndless={() => commit((p) => ({ ...p, ending: null, endlessMode: true, speed: 1 }), 'launch', true)}
          onRestart={() => {
            clearSavedGame();
            setSaveExists(false);
            officePositionRef.current = null;
            setEmployeeId(null);
            replaceState(null);
          }}
        />
      )}
    </div>
  );
}
