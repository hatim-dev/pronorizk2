import React, { useState } from 'react';
import { Archive, ArrowLeft, ChevronDown, ChevronUp, Copy, Play, Trash2 } from 'lucide-react';
import { SavedPool } from '../utils/sampler';

interface PoolsPageProps {
  pools: SavedPool[];
  onUsePool: (pool: SavedPool) => void;
  onRequestDuplicatePool: (pool: SavedPool) => void;
  onRequestDeletePool: (pool: SavedPool) => void;
  onGoToEntry: () => void;
}

function formatDateFr(iso: string): string {
  try {
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

export const PoolsPage: React.FC<PoolsPageProps> = ({
  pools,
  onUsePool,
  onRequestDuplicatePool,
  onRequestDeletePool,
  onGoToEntry,
}) => {
  const [expandedPools, setExpandedPools] = useState<Record<string, boolean>>({});

  const togglePoolExpand = (poolId: string) => {
    setExpandedPools((prev) => ({
      ...prev,
      [poolId]: !prev[poolId],
    }));
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] [text-wrap:balance]">
            Pools enregistrés
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8]">
            Stockés localement sur votre appareil ·{' '}
            <span className="font-mono-tabular text-[#0F172A] dark:text-[#F8FAFC] font-semibold">
              {pools.length}
            </span>{' '}
            pool{pools.length > 1 ? 's' : ''} archivé{pools.length > 1 ? 's' : ''}
          </p>
        </div>

        <button
          type="button"
          onClick={onGoToEntry}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#1A2234] text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] hover:border-[#14A0FF] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4 text-[#0284C7] dark:text-[#14A0FF]" aria-hidden="true" />
          <span>Retour à la saisie</span>
        </button>
      </div>

      {pools.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1A2234] p-8 sm:p-12 text-center space-y-4 shadow-xs dark:shadow-none">
          <div className="w-12 h-12 rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#111827] flex items-center justify-center mx-auto">
            <Archive className="w-6 h-6 text-[#0284C7] dark:text-[#14A0FF]" aria-hidden="true" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h2 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              Aucun pool enregistré pour le moment
            </h2>
            <p className="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
              Saisissez vos matchs et pronostics dans l&apos;onglet Saisie, puis cliquez sur{' '}
              <strong className="text-[#0F172A] dark:text-[#F8FAFC]">Enregistrer</strong> pour archiver un ensemble de matchs sur votre appareil.
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToEntry}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#14A0FF] text-sm font-bold text-[#111827] hover:bg-[#38B2FF] transition-colors"
          >
            Créer un pool
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pools.map((pool) => {
            const totalPronos = pool.rows.reduce((sum, r) => sum + r.pronos.length, 0);
            const isExpanded = !!expandedPools[pool.id];
            const visibleRows = isExpanded ? pool.rows : pool.rows.slice(0, 4);
            const hasMore = pool.rows.length > 4;

            return (
              <article
                key={pool.id}
                className="rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1A2234] p-4 sm:p-5 flex flex-col justify-between gap-4 shadow-xs dark:shadow-none"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                        {pool.name}
                      </h2>
                      <p className="mt-1 text-xs text-[#475569] dark:text-[#94A3B8]">
                        <span className="font-mono-tabular text-[#0F172A] dark:text-[#F8FAFC] font-semibold">
                          {pool.rows.length}
                        </span>{' '}
                        match{pool.rows.length > 1 ? 's' : ''}
                        {' · '}
                        <span className="font-mono-tabular text-[#0284C7] dark:text-[#14A0FF] font-semibold">
                          {totalPronos}
                        </span>{' '}
                        prono{totalPronos > 1 ? 's' : ''}
                        {pool.createdAt && (
                          <>
                            {' · '}
                            <span>{formatDateFr(pool.createdAt)}</span>
                          </>
                        )}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRequestDeletePool(pool)}
                      aria-label={`Supprimer le pool ${pool.name}`}
                      className="min-h-[44px] min-w-[44px] -mt-1 -mr-1 flex items-center justify-center rounded-xl text-[#64748B] dark:text-[#94A3B8] hover:text-[#DC2626] dark:hover:text-[#F87171] hover:bg-[#F1F5F9] dark:hover:bg-[#111827] transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Matches Preview */}
                  <ul className="divide-y divide-[#E2E8F0] dark:divide-[#334155]/60 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#111827] overflow-hidden">
                    {visibleRows.map((row, idx) => (
                      <li
                        key={`${pool.id}-${idx}`}
                        className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                      >
                        <span className="font-semibold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                          {row.match || `Ligne ${idx + 1}`}
                        </span>
                        <span className="font-mono-tabular text-[#475569] dark:text-[#94A3B8] whitespace-nowrap shrink-0">
                          {row.pronos.length > 0 ? row.pronos.join(' · ') : 'Aucun prono'}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {hasMore && (
                    <button
                      type="button"
                      onClick={() => togglePoolExpand(pool.id)}
                      className="text-xs font-semibold text-[#0284C7] dark:text-[#14A0FF] hover:text-[#0369A1] dark:hover:text-[#38B2FF] inline-flex items-center gap-1 transition-colors"
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Réduire la liste</span>
                        </>
                      ) : (
                        <>
                          <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Voir les {pool.rows.length - 4} autres matchs</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {/* Pool Actions */}
                <div className="flex items-center gap-2.5 pt-2 border-t border-[#E2E8F0] dark:border-[#334155]/70">
                  <button
                    type="button"
                    onClick={() => onUsePool(pool)}
                    className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-[#14A0FF] hover:bg-[#38B2FF] text-xs font-bold text-[#111827] active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    <span>Utiliser</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onRequestDuplicatePool(pool)}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#111827] hover:border-[#14A0FF] text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                  >
                    <Copy className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#14A0FF]" aria-hidden="true" />
                    <span>Dupliquer</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
