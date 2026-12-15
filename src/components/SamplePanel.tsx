import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  CornerDownLeft,
  Minus,
  Plus,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import { SampleItem } from '../utils/sampler';

interface SamplePanelProps {
  totalUniqueMatches: number;
  incompleteRowsCount: number;
  isSamplingOpen: boolean;
  sizeInput: string;
  validSize: number;
  sample: SampleItem[];
  sampleNumber: number;
  coverageCount: number;
  cycleIndex: number;
  validationError: string | null;
  onEnterClick: () => void;
  onSizeInputChange: (val: string) => void;
  onStepSize: (delta: number) => void;
  onRegenerate: () => void;
  onResetCycle: () => void;
}

export const SamplePanel: React.FC<SamplePanelProps> = ({
  totalUniqueMatches,
  incompleteRowsCount,
  isSamplingOpen,
  sizeInput,
  validSize,
  sample,
  sampleNumber,
  coverageCount,
  cycleIndex,
  validationError,
  onEnterClick,
  onSizeInputChange,
  onStepSize,
  onRegenerate,
  onResetCycle,
}) => {
  const [copied, setCopied] = useState(false);
  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({});
  const canGenerate = totalUniqueMatches >= 2;

  const toggleExpand = (matchKey: string) => {
    setExpandedKeys((prev) => ({
      ...prev,
      [matchKey]: !prev[matchKey],
    }));
  };

  const handleCopy = async () => {
    if (sample.length === 0) return;
    const text = sample
      .map((item, idx) => `${idx + 1}. ${item.matchName} -> ${item.prono}`)
      .join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable in restricted context
    }
  };

  return (
    <section
      id="echantillon-section"
      className="rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1A2234] p-5 sm:p-6 space-y-5 shadow-xs dark:shadow-none"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            Échantillon aléatoire
          </h2>
          <p className="mt-1 text-xs text-[#475569] dark:text-[#94A3B8]">
            <span className="font-mono-tabular text-[#0F172A] dark:text-[#F8FAFC] font-semibold">
              {totalUniqueMatches}
            </span>{' '}
            match{totalUniqueMatches > 1 ? 's' : ''} unique{totalUniqueMatches > 1 ? 's' : ''} prêt{totalUniqueMatches > 1 ? 's' : ''}
            {incompleteRowsCount > 0 && (
              <>
                {' '}
                ·{' '}
                <span>
                  {incompleteRowsCount} incomplet{incompleteRowsCount > 1 ? 's' : ''}
                </span>
              </>
            )}
          </p>
        </div>

        {sample.length > 0 && (
          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#111827] text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] hover:border-[#14A0FF] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#14A0FF]" aria-hidden="true" />
                <span>Copié</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[#64748B] dark:text-[#94A3B8]" aria-hidden="true" />
                <span>Copier</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Always-visible Enter Button */}
      <button
        type="button"
        onClick={onEnterClick}
        className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#14A0FF] text-sm font-bold text-[#111827] hover:bg-[#38B2FF] active:scale-[0.98] transition-all flex items-center justify-center gap-2.5 shadow-lg shadow-[#14A0FF]/15"
      >
        <CornerDownLeft className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
        <span>
          {isSamplingOpen ? 'Appliquer et tirer un échantillon' : 'Entrée — Choisir la taille'}
        </span>
      </button>

      {/* Validation feedback */}
      {validationError && (
        <div
          role="alert"
          className="rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#111827] px-4 py-3 flex items-start gap-2.5 text-xs text-[#0F172A] dark:text-[#F8FAFC]"
        >
          <AlertCircle className="w-4 h-4 text-[#0284C7] dark:text-[#14A0FF] shrink-0 mt-0.5" aria-hidden="true" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Numeric Input Field (2 to N) revealed after clicking Enter */}
      {isSamplingOpen && canGenerate && (
        <div className="space-y-4 pt-2 border-t border-[#E2E8F0] dark:border-[#334155]/80">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <label
                htmlFor="sample-size-input"
                className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
              >
                Nombre de matchs à tirer
              </label>
              <span className="font-mono-tabular text-xs text-[#475569] dark:text-[#94A3B8]">
                Min 2 · Max {totalUniqueMatches}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onStepSize(-1)}
                disabled={validSize <= 2}
                aria-label="Diminuer la taille de l'échantillon"
                className="min-h-[46px] min-w-[46px] rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#111827] text-[#0F172A] dark:text-[#F8FAFC] hover:border-[#14A0FF] disabled:opacity-40 disabled:pointer-events-none flex items-center justify-center transition-colors shrink-0"
              >
                <Minus className="w-4 h-4" aria-hidden="true" />
              </button>

              <input
                id="sample-size-input"
                type="number"
                inputMode="numeric"
                min={2}
                max={totalUniqueMatches}
                value={sizeInput}
                onChange={(e) => onSizeInputChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    onRegenerate();
                  }
                }}
                className="w-full min-h-[46px] rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#111827] px-4 py-2 text-center font-mono-tabular text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC] focus:outline-none focus:border-[#14A0FF] transition-colors"
              />

              <button
                type="button"
                onClick={() => onStepSize(1)}
                disabled={validSize >= totalUniqueMatches}
                aria-label="Augmenter la taille de l'échantillon"
                className="min-h-[46px] min-w-[46px] rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#111827] text-[#0F172A] dark:text-[#F8FAFC] hover:border-[#14A0FF] disabled:opacity-40 disabled:pointer-events-none flex items-center justify-center transition-colors shrink-0"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Generated Sample List */}
          {sample.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-[#475569] dark:text-[#94A3B8]">
                <span>
                  Tirage <span className="font-mono-tabular text-[#0F172A] dark:text-[#F8FAFC] font-semibold">#{sampleNumber}</span>
                  {' · '}
                  Cycle {cycleIndex} ({coverageCount}/{totalUniqueMatches} couverts)
                </span>
                <button
                  type="button"
                  onClick={onResetCycle}
                  className="text-xs font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#0284C7] dark:hover:text-[#14A0FF] transition-colors inline-flex items-center gap-1"
                  title="Réinitialiser l'historique anti-répétition"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  <span>Nouveau cycle</span>
                </button>
              </div>

              <ul className="divide-y divide-[#E2E8F0] dark:divide-[#334155]/70 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#111827] overflow-hidden">
                {sample.map((item, idx) => {
                  const isExpanded = !!expandedKeys[item.matchKey];
                  return (
                    <li key={item.matchKey}>
                      <button
                        type="button"
                        onClick={() => toggleExpand(item.matchKey)}
                        aria-expanded={isExpanded}
                        title={
                          isExpanded
                            ? 'Cliquer pour réduire'
                            : 'Cliquer pour voir le nom complet du match'
                        }
                        className="w-full min-h-[48px] px-4 py-3 text-left flex items-start justify-between gap-3 hover:bg-[#F1F5F9] dark:hover:bg-[#1A2234]/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#14A0FF]"
                      >
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                          <span className="font-mono-tabular text-xs font-semibold text-[#64748B] dark:text-[#94A3B8] w-5 shrink-0 pt-0.5">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <div className="min-w-0 flex-1">
                            <span
                              className={`block text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC] ${
                                isExpanded
                                  ? 'whitespace-normal break-words leading-snug'
                                  : 'truncate'
                              }`}
                            >
                              {item.matchName}
                            </span>
                            {isExpanded && item.availablePronos.length > 1 && (
                              <span className="mt-1 block text-[11px] text-[#475569] dark:text-[#94A3B8]">
                                Pronostics saisis :{' '}
                                <span className="font-bold text-[#3c7629]">
                                  {item.availablePronos.join(' · ')}
                                </span>
                              </span>
                            )}
                          </div>
                        </div>

                        <span className="tabular-nums text-[15px] sm:text-base font-extrabold text-[#3c7629] whitespace-nowrap shrink-0 self-center">
                          {item.prono}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              {/* Regenerate Button */}
              <button
                type="button"
                onClick={onRegenerate}
                className="w-full min-h-[48px] px-5 py-3 rounded-xl border border-[#14A0FF] bg-[#14A0FF]/10 text-sm font-bold text-[#0284C7] dark:text-[#14A0FF] hover:bg-[#14A0FF] hover:text-[#111827] dark:hover:text-[#111827] active:scale-[0.98] transition-all flex items-center justify-center gap-2.5"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>Régénérer un autre échantillon</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Subtle empty explanation before clicking Enter */}
      {!isSamplingOpen && (
        <div className="rounded-xl border border-[#E2E8F0] dark:border-[#334155]/70 bg-[#F8FAFC] dark:bg-[#111827]/70 p-4 text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
          Saisissez au moins <strong className="text-[#0F172A] dark:text-[#F8FAFC]">2 matchs</strong> avec leurs pronostics, puis appuyez sur{' '}
          <strong className="text-[#0F172A] dark:text-[#F8FAFC]">Entrée</strong> pour choisir la taille de l&apos;échantillon et lancer un tirage intelligent sans doublons.
        </div>
      )}
    </section>
  );
};
