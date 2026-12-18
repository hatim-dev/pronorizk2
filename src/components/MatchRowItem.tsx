import React, { useRef, useState } from 'react';
import { AlertTriangle, ChevronDown, Trash2, X } from 'lucide-react';
import {
  isPendingCornerProno,
  isPendingTeamGoalProno,
  MAX_MATCH_LENGTH,
  MatchRow,
  Pronostic,
} from '../utils/sampler';

interface MatchRowItemProps {
  row: MatchRow;
  index: number;
  canDelete: boolean;
  isDuplicateName: boolean;
  forceAlertMissingProno: boolean;
  onChangeMatch: (id: string, value: string) => void;
  onOpenPronoPicker: (id: string) => void;
  onRemoveProno: (id: string, prono: Pronostic) => void;
  onDeleteRow: (id: string) => void;
}

export const MatchRowItem: React.FC<MatchRowItemProps> = ({
  row,
  index,
  canDelete,
  isDuplicateName,
  forceAlertMissingProno,
  onChangeMatch,
  onOpenPronoPicker,
  onRemoveProno,
  onDeleteRow,
}) => {
  const [touchedInput, setTouchedInput] = useState(false);
  const isComposingRef = useRef(false);

  const trimmedMatch = row.match.trim();
  const charCount = row.match.length;
  const isAtLimit = charCount >= MAX_MATCH_LENGTH;

  const isMissingProno =
    trimmedMatch.length > 0 &&
    row.pronos.length === 0 &&
    (touchedInput || forceAlertMissingProno);

  const hasPendingCorner = row.pronos.some((p) => isPendingCornerProno(p));
  const hasPendingTeamGoal = row.pronos.some((p) => isPendingTeamGoalProno(p));

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value.slice(0, MAX_MATCH_LENGTH);
    const nativeIsComposing =
      typeof (e.nativeEvent as InputEvent).isComposing === 'boolean' &&
      (e.nativeEvent as InputEvent).isComposing;

    if (isComposingRef.current || nativeIsComposing) {
      onChangeMatch(row.id, rawValue);
      return;
    }

    onChangeMatch(row.id, rawValue.toUpperCase());
  };

  const handleCompositionStart = () => {
    isComposingRef.current = true;
  };

  const handleCompositionEnd = (e: React.CompositionEvent<HTMLInputElement>) => {
    isComposingRef.current = false;
    const upperValue = e.currentTarget.value
      .toUpperCase()
      .slice(0, MAX_MATCH_LENGTH);
    onChangeMatch(row.id, upperValue);
  };

  return (
    <div
      id={`match-row-${row.id}`}
      className={`rounded-2xl border bg-white dark:bg-[#1A2234] p-3.5 sm:p-4 transition-colors focus-within:border-[#14A0FF] shadow-xs dark:shadow-none ${
        isMissingProno || hasPendingCorner || hasPendingTeamGoal
          ? 'border-[#F59E0B] dark:border-[#FBBF24]/70'
          : 'border-[#E2E8F0] dark:border-[#334155]'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3">
        {/* Index + Match Text Input (30 chars max, forced uppercase) */}
        <div className="flex items-center gap-2.5 flex-1 min-w-0">
          <span className="font-mono-tabular text-xs font-semibold text-[#64748B] dark:text-[#94A3B8] w-6 shrink-0 select-none">
            {String(index + 1).padStart(2, '0')}
          </span>

          <div className="relative flex-1 min-w-0">
            <input
              type="text"
              value={row.match}
              maxLength={MAX_MATCH_LENGTH}
              autoCapitalize="characters"
              autoCorrect="off"
              autoComplete="off"
              spellCheck={false}
              onCompositionStart={handleCompositionStart}
              onCompositionEnd={handleCompositionEnd}
              onChange={handleInputChange}
              onBlur={(e) => {
                isComposingRef.current = false;
                const normalized = e.currentTarget.value
                  .toUpperCase()
                  .slice(0, MAX_MATCH_LENGTH);
                if (normalized !== row.match) {
                  onChangeMatch(row.id, normalized);
                }
                if (normalized.trim().length > 0) {
                  setTouchedInput(true);
                }
              }}
              placeholder="Nom du match (30 max)"
              aria-label={`Match ${index + 1}`}
              className="w-full min-h-[44px] rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#111827] pl-3.5 pr-14 py-2 text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC] uppercase placeholder:normal-case placeholder-[#64748B]/70 dark:placeholder-[#94A3B8]/60 focus:outline-none focus:border-[#14A0FF] transition-colors"
            />
            <span
              className={`font-mono-tabular pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-medium ${
                isAtLimit
                  ? 'text-[#0284C7] dark:text-[#14A0FF]'
                  : 'text-[#64748B] dark:text-[#94A3B8]'
              }`}
            >
              {charCount}/{MAX_MATCH_LENGTH}
            </span>
          </div>
        </div>

        {/* Prono Selector Button + Delete Row */}
        <div className="flex items-center gap-2 pl-8 sm:pl-0 shrink-0">
          <button
            type="button"
            onClick={() => onOpenPronoPicker(row.id)}
            className={`flex-1 sm:flex-initial sm:min-w-[172px] min-h-[44px] px-3.5 py-2 rounded-xl border text-left text-xs font-semibold transition-colors flex items-center justify-between gap-2 whitespace-nowrap ${
              row.pronos.length > 0
                ? 'border-[#14A0FF]/70 bg-[#14A0FF]/10 text-[#0F172A] dark:text-[#F8FAFC] hover:border-[#14A0FF]'
                : isMissingProno
                ? 'border-[#F59E0B] dark:border-[#FBBF24] bg-[#FFFBEB] dark:bg-[#FBBF24]/10 text-[#B45309] dark:text-[#FBBF24] hover:bg-[#FEF3C7] dark:hover:bg-[#FBBF24]/20'
                : 'border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#111827] text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:border-[#94A3B8]'
            }`}
          >
            <span className="truncate">
              {row.pronos.length === 0
                ? 'Choisir prono(s)'
                : row.pronos.length === 1
                ? row.pronos[0]
                : `${row.pronos.length} pronos choisis`}
            </span>
            <ChevronDown
              className={`w-4 h-4 shrink-0 ${
                isMissingProno
                  ? 'text-[#B45309] dark:text-[#FBBF24]'
                  : 'text-[#64748B] dark:text-[#94A3B8]'
              }`}
              aria-hidden="true"
            />
          </button>

          {canDelete && (
            <button
              type="button"
              onClick={() => onDeleteRow(row.id)}
              aria-label={`Supprimer le match ${index + 1}`}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-transparent text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F1F5F9] dark:hover:bg-[#334155]/50 transition-colors shrink-0"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Selected Pronos Interactive List + Duplicate Notice */}
      {(row.pronos.length > 0 || isDuplicateName) && (
        <div className="mt-2.5 pl-8 flex flex-wrap items-center gap-1.5">
          {row.pronos.map((prono) => {
            const pendingCorner = isPendingCornerProno(prono);
            const pendingTeamGoal = isPendingTeamGoalProno(prono);
            const pendingCount = pendingCorner || pendingTeamGoal;
            return (
              <button
                key={prono}
                type="button"
                onClick={() =>
                  pendingCount
                    ? onOpenPronoPicker(row.id)
                    : onRemoveProno(row.id, prono)
                }
                title={
                  pendingCorner
                    ? `Ajouter le nombre de corners pour ${prono}`
                    : pendingTeamGoal
                    ? `Ajouter le nombre de buts pour ${prono}`
                    : `Retirer ${prono}`
                }
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-mono-tabular text-xs font-semibold transition-colors min-h-[30px] ${
                  pendingCount
                    ? 'border-[#F59E0B] dark:border-[#FBBF24] bg-[#FFFBEB] dark:bg-[#FBBF24]/10 text-[#B45309] dark:text-[#FBBF24]'
                    : 'border-[#CBD5E1] dark:border-[#334155] bg-[#F1F5F9] dark:bg-[#111827] text-[#0F172A] dark:text-[#F8FAFC] hover:border-[#14A0FF] hover:text-[#0284C7] dark:hover:text-[#14A0FF]'
                }`}
              >
                <span>{pendingCount ? `${prono} (nb requis)` : prono}</span>
                {!pendingCount && (
                  <X className="w-3 h-3 text-[#64748B] dark:text-[#94A3B8]" aria-hidden="true" />
                )}
              </button>
            );
          })}

          {isDuplicateName && (
            <span className="text-[11px] text-[#0284C7] dark:text-[#14A0FF] ml-1 font-medium">
              Même match détecté · pronos fusionnés au tirage
            </span>
          )}
        </div>
      )}

      {/* Missing Prono Alert Naming the Match */}
      {isMissingProno && (
        <div
          role="alert"
          className="mt-2.5 pl-8 flex flex-wrap items-center justify-between gap-2 text-xs text-[#B45309] dark:text-[#FBBF24]"
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">
              Veuillez saisir un pronostic pour «{' '}
              <strong className="font-semibold">{trimmedMatch}</strong> »
            </span>
          </div>
          <button
            type="button"
            onClick={() => onOpenPronoPicker(row.id)}
            className="text-xs font-bold underline underline-offset-2 hover:text-[#0F172A] dark:hover:text-[#F8FAFC] transition-colors whitespace-nowrap"
          >
            Saisir le prono
          </button>
        </div>
      )}

      {/* Pending Corner Count Alert */}
      {hasPendingCorner && (
        <div
          role="alert"
          className="mt-2 pl-8 flex flex-wrap items-center justify-between gap-2 text-xs text-[#B45309] dark:text-[#FBBF24]"
        >
          <div className="flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              Indiquez le nombre de corners pour «{' '}
              <strong className="font-semibold">
                {trimmedMatch || `Ligne ${index + 1}`}
              </strong>{' '}
              »
            </span>
          </div>
          <button
            type="button"
            onClick={() => onOpenPronoPicker(row.id)}
            className="text-xs font-bold underline underline-offset-2 hover:text-[#0F172A] dark:hover:text-[#F8FAFC] transition-colors whitespace-nowrap"
          >
            Saisir le nombre
          </button>
        </div>
      )}
      {/* Pending Team Goals Count Alert */}
      {hasPendingTeamGoal && (
        <div
          role="alert"
          className="mt-2 pl-8 flex flex-wrap items-center justify-between gap-2 text-xs text-[#B45309] dark:text-[#FBBF24]"
        >
          <div className="flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              Indiquez le nombre de buts pour «{' '}
              <strong className="font-semibold">
                {trimmedMatch || `Ligne ${index + 1}`}
              </strong>{' '}
              »
            </span>
          </div>
          <button
            type="button"
            onClick={() => onOpenPronoPicker(row.id)}
            className="text-xs font-bold underline underline-offset-2 hover:text-[#0F172A] dark:hover:text-[#F8FAFC] transition-colors whitespace-nowrap"
          >
            Saisir le nombre
          </button>
        </div>
      )}
    </div>
  );
};
