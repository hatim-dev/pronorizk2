import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Check, RotateCcw, X } from 'lucide-react';
import {
  CORNER_PRONOSTICS,
  CornerPronosticBase,
  formatCornerProno,
  formatTeamGoalProno,
  isPendingCornerProno,
  isPendingTeamGoalProno,
  parseCornerProno,
  parseTeamGoalProno,
  PRONO_GROUPS,
  Pronostic,
  TEAM_GOAL_PRONOSTICS,
  TeamGoalPronosticBase,
} from '../utils/sampler';

interface PronoPickerModalProps {
  isOpen: boolean;
  matchLabel: string;
  selectedPronos: Pronostic[];
  onToggleStandardProno: (prono: Pronostic) => void;
  onToggleCornerBase: (base: CornerPronosticBase) => void;
  onUpdateCornerCount: (base: CornerPronosticBase, count: string) => void;
  onToggleTeamGoalBase: (base: TeamGoalPronosticBase) => void;
  onUpdateTeamGoalCount: (base: TeamGoalPronosticBase, count: string) => void;
  onClearPronos: () => void;
  onClose: () => void;
}

export const PronoPickerModal: React.FC<PronoPickerModalProps> = ({
  isOpen,
  matchLabel,
  selectedPronos,
  onToggleStandardProno,
  onToggleCornerBase,
  onUpdateCornerCount,
  onToggleTeamGoalBase,
  onUpdateTeamGoalCount,
  onClearPronos,
  onClose,
}) => {
  const [countWarning, setCountWarning] = useState<string | null>(null);
  const cornerInputRefs = useRef<Partial<Record<CornerPronosticBase, HTMLInputElement | null>>>({});
  const teamGoalInputRefs = useRef<
    Partial<Record<TeamGoalPronosticBase, HTMLInputElement | null>>
  >({});

  useEffect(() => {
    if (!isOpen) {
      setCountWarning(null);
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selectedSet = new Set(selectedPronos);

  const activeCorners = new Map<CornerPronosticBase, { raw: string; count: string }>();
  const activeTeamGoals = new Map<TeamGoalPronosticBase, { raw: string; count: string }>();
  for (const p of selectedPronos) {
    const parsedCorner = parseCornerProno(p);
    if (parsedCorner) {
      activeCorners.set(parsedCorner.base, { raw: p, count: parsedCorner.count });
      continue;
    }
    const parsedTeamGoal = parseTeamGoalProno(p);
    if (parsedTeamGoal) {
      activeTeamGoals.set(parsedTeamGoal.base, { raw: p, count: parsedTeamGoal.count });
    }
  }

  const handleCornerToggle = (base: CornerPronosticBase) => {
    const wasActive = activeCorners.has(base);
    onToggleCornerBase(base);
    setCountWarning(null);
    if (!wasActive) {
      setTimeout(() => {
        cornerInputRefs.current[base]?.focus();
      }, 40);
    }
  };

  const handleTeamGoalToggle = (base: TeamGoalPronosticBase) => {
    const wasActive = activeTeamGoals.has(base);
    onToggleTeamGoalBase(base);
    setCountWarning(null);
    if (!wasActive) {
      setTimeout(() => {
        teamGoalInputRefs.current[base]?.focus();
      }, 40);
    }
  };

  const handleValidate = () => {
    for (const prono of selectedPronos) {
      if (isPendingCornerProno(prono)) {
        const base = prono as CornerPronosticBase;
        setCountWarning(`Veuillez saisir le nombre de corners pour « ${base} ».`);
        setTimeout(() => {
          cornerInputRefs.current[base]?.focus();
        }, 30);
        return;
      }
      if (isPendingTeamGoalProno(prono)) {
        const base = prono as TeamGoalPronosticBase;
        setCountWarning(`Veuillez saisir le nombre de buts pour « ${base} ».`);
        setTimeout(() => {
          teamGoalInputRefs.current[base]?.focus();
        }, 30);
        return;
      }
    }
    setCountWarning(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 dark:bg-black/75 backdrop-blur-sm sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="prono-picker-title"
    >
      <div
        className="w-full sm:max-w-xl rounded-t-3xl sm:rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#111827] shadow-2xl flex flex-col max-h-[88dvh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag affordance on mobile */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1.5 rounded-full bg-[#CBD5E1] dark:bg-[#334155]" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#E2E8F0] dark:border-[#334155]/80">
          <div className="min-w-0">
            <h2
              id="prono-picker-title"
              className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate"
            >
              {matchLabel.trim() ? matchLabel.trim() : 'Sélection des pronostics'}
            </h2>
            <p className="mt-0.5 text-xs text-[#475569] dark:text-[#94A3B8]">
              Plusieurs choix possibles ·{' '}
              <span className="font-mono-tabular text-[#0284C7] dark:text-[#14A0FF] font-semibold">
                {selectedPronos.length}
              </span>{' '}
              sélectionné{selectedPronos.length > 1 ? 's' : ''}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] transition-colors"
            aria-label="Fermer le sélecteur"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Groups */}
        <div className="overflow-y-auto px-5 py-4 space-y-5">
          {PRONO_GROUPS.map((group) => {
            const colsClass =
              group.columns === 2
                ? 'grid-cols-2'
                : group.columns === 3
                ? 'grid-cols-3'
                : 'grid-cols-3 sm:grid-cols-5';

            return (
              <div key={group.label}>
                <h3 className="text-xs font-semibold text-[#475569] dark:text-[#94A3B8] mb-2.5">
                  {group.label}
                </h3>
                <div className={`grid gap-2 ${colsClass}`}>
                  {group.items.map((option) => {
                    if (group.isCornerGroup) {
                      const base = option.value as CornerPronosticBase;
                      const active = activeCorners.has(base);
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => handleCornerToggle(base)}
                          aria-pressed={active}
                          className={`min-h-[44px] px-2.5 sm:px-3 py-2 rounded-xl font-mono-tabular text-[11px] sm:text-xs font-semibold transition-all flex items-center justify-between gap-1.5 border active:scale-[0.97] whitespace-nowrap ${
                            active
                              ? 'bg-[#14A0FF] text-[#111827] border-[#14A0FF] shadow-sm'
                              : 'bg-[#F8FAFC] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC] border-[#CBD5E1] dark:border-[#334155] hover:border-[#94A3B8]'
                          }`}
                        >
                          <span className="truncate">{option.label}</span>
                          {active && <Check className="w-3.5 h-3.5 shrink-0 stroke-[2.5]" />}
                        </button>
                      );
                    }

                    if (group.isTeamGoalsGroup) {
                      const base = option.value as TeamGoalPronosticBase;
                      const active = activeTeamGoals.has(base);
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => handleTeamGoalToggle(base)}
                          aria-pressed={active}
                          className={`min-h-[44px] px-2.5 sm:px-3 py-2 rounded-xl font-mono-tabular text-[11px] sm:text-xs font-semibold transition-all flex items-center justify-between gap-1.5 border active:scale-[0.97] whitespace-nowrap ${
                            active
                              ? 'bg-[#14A0FF] text-[#111827] border-[#14A0FF] shadow-sm'
                              : 'bg-[#F8FAFC] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC] border-[#CBD5E1] dark:border-[#334155] hover:border-[#94A3B8]'
                          }`}
                        >
                          <span className="truncate">{option.label}</span>
                          {active && <Check className="w-3.5 h-3.5 shrink-0 stroke-[2.5]" />}
                        </button>
                      );
                    }

                    const active = selectedSet.has(option.value);
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => onToggleStandardProno(option.value)}
                        aria-pressed={active}
                        className={`min-h-[44px] px-2.5 py-2 rounded-xl font-mono-tabular text-xs font-semibold transition-all flex items-center justify-center gap-1.5 border active:scale-[0.97] whitespace-nowrap ${
                          active
                            ? 'bg-[#14A0FF] text-[#111827] border-[#14A0FF] shadow-sm'
                            : 'bg-[#F8FAFC] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC] border-[#CBD5E1] dark:border-[#334155] hover:border-[#94A3B8]'
                        }`}
                      >
                        <span className="truncate">{option.label}</span>
                        {active && <Check className="w-3.5 h-3.5 shrink-0 stroke-[2.5]" />}
                      </button>
                    );
                  })}
                </div>

                {/* Numeric Input(s) for active Team Goals pronostics */}
                {group.isTeamGoalsGroup && activeTeamGoals.size > 0 && (
                  <div className="mt-3 space-y-2 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#1A2234] p-3">
                    <p className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                      Nombre total de buts à saisir :
                    </p>
                    {TEAM_GOAL_PRONOSTICS.filter((b) => activeTeamGoals.has(b)).map((base) => {
                      const entry = activeTeamGoals.get(base)!;
                      const preview = formatTeamGoalProno(base, entry.count);
                      return (
                        <div
                          key={base}
                          className="flex items-center justify-between gap-3"
                        >
                          <label
                            htmlFor={`team-goal-input-${base}`}
                            className="text-xs font-medium text-[#475569] dark:text-[#94A3B8] truncate"
                          >
                            {base}
                            {entry.count && (
                              <span className="ml-2 font-mono-tabular text-[#0284C7] dark:text-[#14A0FF] font-semibold">
                                → {preview}
                              </span>
                            )}
                          </label>
                          <input
                            id={`team-goal-input-${base}`}
                            ref={(el) => {
                              teamGoalInputRefs.current[base] = el;
                            }}
                            type="number"
                            inputMode="decimal"
                            min={0}
                            step="any"
                            value={entry.count}
                            onChange={(e) => {
                              setCountWarning(null);
                              onUpdateTeamGoalCount(base, e.target.value);
                            }}
                            placeholder="Nb"
                            className="w-24 min-h-[40px] rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#111827] px-3 py-1.5 text-center font-mono-tabular text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] placeholder-[#64748B]/70 dark:placeholder-[#94A3B8]/60 focus:outline-none focus:border-[#14A0FF]"
                          />
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Numeric Input(s) for active Corner pronostics */}
                {group.isCornerGroup && activeCorners.size > 0 && (
                  <div className="mt-3 space-y-2 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#1A2234] p-3">
                    <p className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                      Nombre de corners à saisir :
                    </p>
                    {CORNER_PRONOSTICS.filter((b) => activeCorners.has(b)).map((base) => {
                      const entry = activeCorners.get(base)!;
                      const preview = formatCornerProno(base, entry.count);
                      return (
                        <div
                          key={base}
                          className="flex items-center justify-between gap-3"
                        >
                          <label
                            htmlFor={`corner-input-${base}`}
                            className="text-xs font-medium text-[#475569] dark:text-[#94A3B8] truncate"
                          >
                            {base}
                            {entry.count && (
                              <span className="ml-2 font-mono-tabular text-[#0284C7] dark:text-[#14A0FF] font-semibold">
                                → {preview}
                              </span>
                            )}
                          </label>
                          <input
                            id={`corner-input-${base}`}
                            ref={(el) => {
                              cornerInputRefs.current[base] = el;
                            }}
                            type="number"
                            inputMode="decimal"
                            min={0}
                            step="any"
                            value={entry.count}
                            onChange={(e) => {
                              setCountWarning(null);
                              onUpdateCornerCount(base, e.target.value);
                            }}
                            placeholder="Nb"
                            className="w-24 min-h-[40px] rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#111827] px-3 py-1.5 text-center font-mono-tabular text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] placeholder-[#64748B]/70 dark:placeholder-[#94A3B8]/60 focus:outline-none focus:border-[#14A0FF]"
                          />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          {countWarning && (
            <div
              role="alert"
              className="rounded-xl border border-[#F59E0B] dark:border-[#FBBF24]/50 bg-[#FFFBEB] dark:bg-[#1A2234] px-3.5 py-2.5 flex items-center gap-2 text-xs text-[#B45309] dark:text-[#FBBF24]"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{countWarning}</span>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-4 border-t border-[#E2E8F0] dark:border-[#334155]/80 flex items-center gap-3 pb-safe">
          <button
            type="button"
            onClick={() => {
              setCountWarning(null);
              onClearPronos();
            }}
            disabled={selectedPronos.length === 0}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#1E293B] text-xs font-semibold text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:border-[#94A3B8] disabled:opacity-40 disabled:pointer-events-none transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Effacer</span>
          </button>

          <button
            type="button"
            onClick={handleValidate}
            className="flex-1 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#14A0FF] text-sm font-bold text-[#111827] hover:bg-[#38B2FF] active:scale-[0.98] transition-all whitespace-nowrap"
          >
            Valider ({selectedPronos.length})
          </button>
        </div>
      </div>
    </div>
  );
};
