import React, { useEffect, useMemo, useState } from 'react';
import { BookmarkPlus, CheckCircle2, Moon, Plus, Sun, Trash2 } from 'lucide-react';
import { MatchRowItem } from './components/MatchRowItem';
import { ConfirmDialog, PoolNameModal } from './components/PoolModals';
import { PoolsPage } from './components/PoolsPage';
import { PronoPickerModal } from './components/PronoPickerModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SamplePanel } from './components/SamplePanel';
import {
  buildUniqueMatchPool,
  CornerPronosticBase,
  createInitialDrawHistory,
  DrawHistoryState,
  formatCornerProno,
  formatTeamGoalProno,
  generateSmartSample,
  INITIAL_ROW_COUNT,
  MAX_MATCH_LENGTH,
  MatchRow,
  normalizeMatchName,
  normalizePronosticDecimal,
  parseCornerProno,
  parseTeamGoalProno,
  Pronostic,
  SampleItem,
  SavedPool,
  TeamGoalPronosticBase,
} from './utils/sampler';

const STORAGE_KEY = 'pronopick_rows_v1';
const POOLS_STORAGE_KEY = 'pronopick_pools_v1';
const THEME_STORAGE_KEY = 'pronopick_theme_v1';

type AppPage = 'saisie' | 'pools';
type ThemeMode = 'dark' | 'light';

function createId(prefix: string): string {
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function createEmptyRows(count: number): MatchRow[] {
  return Array.from({ length: count }, () => ({
    id: createId('row'),
    match: '',
    pronos: [],
  }));
}

function loadInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

function loadInitialRows(): MatchRow[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyRows(INITIAL_ROW_COUNT);
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return createEmptyRows(INITIAL_ROW_COUNT);
    }
    const sanitized: MatchRow[] = parsed
      .filter((item): item is MatchRow => typeof item === 'object' && item !== null)
      .map((item) => ({
        id: typeof item.id === 'string' ? item.id : createId('row'),
        match:
          typeof item.match === 'string'
            ? item.match.toUpperCase().slice(0, MAX_MATCH_LENGTH)
            : '',
        pronos: Array.isArray(item.pronos)
          ? item.pronos.map((p) => (typeof p === 'string' ? normalizePronosticDecimal(p) : p))
          : [],
      }));
    while (sanitized.length < INITIAL_ROW_COUNT) {
      sanitized.push({ id: createId('row'), match: '', pronos: [] });
    }
    return sanitized;
  } catch {
    return createEmptyRows(INITIAL_ROW_COUNT);
  }
}

function loadInitialPools(): SavedPool[] {
  try {
    const raw = localStorage.getItem(POOLS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is SavedPool => typeof item === 'object' && item !== null)
      .map((item) => ({
        id: typeof item.id === 'string' ? item.id : createId('pool'),
        name: typeof item.name === 'string' ? item.name : 'Pool sans nom',
        createdAt: typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
        rows: Array.isArray(item.rows)
          ? item.rows.map((r) => ({
              match:
                typeof r?.match === 'string'
                  ? r.match.toUpperCase().slice(0, MAX_MATCH_LENGTH)
                  : '',
              pronos: Array.isArray(r?.pronos)
                ? r.pronos.map((p) => (typeof p === 'string' ? normalizePronosticDecimal(p) : p))
                : [],
            }))
          : [],
      }));
  } catch {
    return [];
  }
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(loadInitialTheme);
  const [activePage, setActivePage] = useState<AppPage>('saisie');
  const [rows, setRows] = useState<MatchRow[]>(loadInitialRows);
  const [pools, setPools] = useState<SavedPool[]>(loadInitialPools);
  const [activePickerRowId, setActivePickerRowId] = useState<string | null>(null);
  const [forceAlertMissingProno, setForceAlertMissingProno] = useState(false);

  const [isSamplingOpen, setIsSamplingOpen] = useState(false);
  const [sizeInput, setSizeInput] = useState<string>('2');
  const [validSize, setValidSize] = useState<number>(2);
  const [sample, setSample] = useState<SampleItem[]>([]);
  const [history, setHistory] = useState<DrawHistoryState>(createInitialDrawHistory);
  const [coverageCount, setCoverageCount] = useState<number>(0);
  const [cycleIndex, setCycleIndex] = useState<number>(1);
  const [validationError, setValidationError] = useState<string | null>(null);

  const [isClearConfirmOpen, setIsClearConfirmOpen] = useState(false);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [poolToDuplicate, setPoolToDuplicate] = useState<SavedPool | null>(null);
  const [poolToDelete, setPoolToDelete] = useState<SavedPool | null>(null);
  const [actionBanner, setActionBanner] = useState<{
    type: 'success' | 'warning';
    text: string;
  } | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage quota errors
    }
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', theme === 'dark' ? '#111827' : '#F8FAFC');
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rows));
    } catch {
      // Ignore storage quota errors
    }
  }, [rows]);

  useEffect(() => {
    try {
      localStorage.setItem(POOLS_STORAGE_KEY, JSON.stringify(pools));
    } catch {
      // Ignore storage quota errors
    }
  }, [pools]);

  const {
    validMatches,
    mergedNames,
    missingPronoMatches,
    missingMatchNameRows,
    missingCornerCountMatches,
    missingTeamGoalCountMatches,
    incompleteRowsCount,
  } = useMemo(() => buildUniqueMatchPool(rows), [rows]);

  const duplicateKeySet = useMemo(() => {
    const counts = new Map<string, number>();
    for (const row of rows) {
      const norm = normalizeMatchName(row.match);
      if (norm && row.pronos.length > 0) {
        counts.set(norm, (counts.get(norm) ?? 0) + 1);
      }
    }
    const dupes = new Set<string>();
    for (const [k, c] of counts.entries()) {
      if (c > 1) dupes.add(k);
    }
    return dupes;
  }, [rows]);

  const enteredMatchesCount = useMemo(
    () => rows.filter((row) => row.match.trim().length > 0).length,
    [rows]
  );

  const totalPronosCount = useMemo(
    () => rows.reduce((sum, row) => sum + row.pronos.length, 0),
    [rows]
  );

  const nonEmptyRowsForSave = useMemo(
    () =>
      rows
        .filter((r) => r.match.trim().length > 0 || r.pronos.length > 0)
        .map((r) => ({
          match: r.match.trim().toUpperCase().slice(0, MAX_MATCH_LENGTH),
          pronos: [...r.pronos],
        })),
    [rows]
  );

  useEffect(() => {
    if (validMatches.length < 2) {
      if (isSamplingOpen) {
        setIsSamplingOpen(false);
        setSample([]);
      }
      return;
    }
    if (validSize > validMatches.length) {
      setValidSize(validMatches.length);
      setSizeInput(String(validMatches.length));
    }
  }, [validMatches.length, validSize, isSamplingOpen]);

  const activePickerRow = useMemo(
    () => rows.find((r) => r.id === activePickerRowId) ?? null,
    [rows, activePickerRowId]
  );

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleChangeMatch = (id: string, value: string) => {
    const clamped = value.slice(0, MAX_MATCH_LENGTH);
    setRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, match: clamped } : row))
    );
    if (validationError) setValidationError(null);
    if (actionBanner) setActionBanner(null);
  };

  const handleToggleStandardProno = (id: string, prono: Pronostic) => {
    setRows((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;
        const exists = row.pronos.includes(prono);
        return {
          ...row,
          pronos: exists
            ? row.pronos.filter((p) => p !== prono)
            : [...row.pronos, prono],
        };
      })
    );
    if (validationError) setValidationError(null);
    if (actionBanner) setActionBanner(null);
  };

  const handleToggleCornerBase = (id: string, base: CornerPronosticBase) => {
    setRows((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;
        const existingIndex = row.pronos.findIndex((p) => {
          const parsed = parseCornerProno(p);
          return parsed?.base === base;
        });
        if (existingIndex >= 0) {
          return {
            ...row,
            pronos: row.pronos.filter((_, idx) => idx !== existingIndex),
          };
        }
        return {
          ...row,
          pronos: [...row.pronos, base],
        };
      })
    );
    if (validationError) setValidationError(null);
  };

  const handleUpdateCornerCount = (
    id: string,
    base: CornerPronosticBase,
    count: string
  ) => {
    const formatted = formatCornerProno(base, count);
    setRows((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;
        const idx = row.pronos.findIndex((p) => parseCornerProno(p)?.base === base);
        if (idx === -1) {
          return { ...row, pronos: [...row.pronos, formatted] };
        }
        const nextPronos = [...row.pronos];
        nextPronos[idx] = formatted;
        return { ...row, pronos: nextPronos };
      })
    );
    if (validationError) setValidationError(null);
  };

  const handleToggleTeamGoalBase = (id: string, base: TeamGoalPronosticBase) => {
    setRows((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;
        const existingIndex = row.pronos.findIndex((p) => {
          const parsed = parseTeamGoalProno(p);
          return parsed?.base === base;
        });
        if (existingIndex >= 0) {
          return {
            ...row,
            pronos: row.pronos.filter((_, idx) => idx !== existingIndex),
          };
        }
        return {
          ...row,
          pronos: [...row.pronos, base],
        };
      })
    );
    if (validationError) setValidationError(null);
  };

  const handleUpdateTeamGoalCount = (
    id: string,
    base: TeamGoalPronosticBase,
    count: string
  ) => {
    const formatted = formatTeamGoalProno(base, count);
    setRows((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;
        const idx = row.pronos.findIndex((p) => parseTeamGoalProno(p)?.base === base);
        if (idx === -1) {
          return { ...row, pronos: [...row.pronos, formatted] };
        }
        const nextPronos = [...row.pronos];
        nextPronos[idx] = formatted;
        return { ...row, pronos: nextPronos };
      })
    );
    if (validationError) setValidationError(null);
  };

  const handleClearRowPronos = (id: string) => {
    setRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, pronos: [] } : row))
    );
  };

  const handleAddRow = () => {
    setRows((prev) => [...prev, { id: createId('row'), match: '', pronos: [] }]);
  };

  const handleDeleteRow = (id: string) => {
    setRows((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((row) => row.id !== id);
    });
  };

  const handleConfirmClearAll = () => {
    setRows(createEmptyRows(INITIAL_ROW_COUNT));
    setForceAlertMissingProno(false);
    setIsSamplingOpen(false);
    setSample([]);
    setHistory(createInitialDrawHistory());
    setCoverageCount(0);
    setCycleIndex(1);
    setValidationError(null);
    setSizeInput('2');
    setValidSize(2);
    setActionBanner(null);
    setIsClearConfirmOpen(false);
  };

  const handleRequestSavePool = () => {
    if (nonEmptyRowsForSave.length === 0) {
      setActionBanner({
        type: 'warning',
        text: 'Saisissez au moins un match avec ses pronostics avant d’enregistrer un pool.',
      });
      return;
    }
    setActionBanner(null);
    setIsSaveModalOpen(true);
  };

  const handleConfirmSavePool = (name: string) => {
    const newPool: SavedPool = {
      id: createId('pool'),
      name,
      createdAt: new Date().toISOString(),
      rows: nonEmptyRowsForSave,
    };
    setPools((prev) => [newPool, ...prev]);
    setIsSaveModalOpen(false);
    setActionBanner({
      type: 'success',
      text: `Pool « ${name} » enregistré sur votre appareil.`,
    });
  };

  const handleUsePool = (pool: SavedPool) => {
    const loadedRows: MatchRow[] = pool.rows.map((r) => ({
      id: createId('row'),
      match: r.match.toUpperCase().slice(0, MAX_MATCH_LENGTH),
      pronos: [...r.pronos],
    }));
    while (loadedRows.length < INITIAL_ROW_COUNT) {
      loadedRows.push({ id: createId('row'), match: '', pronos: [] });
    }
    setRows(loadedRows);
    setForceAlertMissingProno(false);
    setIsSamplingOpen(false);
    setSample([]);
    setHistory(createInitialDrawHistory());
    setCoverageCount(0);
    setCycleIndex(1);
    setValidationError(null);
    setActionBanner({
      type: 'success',
      text: `Pool « ${pool.name} » chargé dans la saisie.`,
    });
    setActivePage('saisie');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmDuplicatePool = (newName: string) => {
    if (!poolToDuplicate) return;
    const duplicated: SavedPool = {
      id: createId('pool'),
      name: newName,
      createdAt: new Date().toISOString(),
      rows: poolToDuplicate.rows.map((r) => ({
        match: r.match,
        pronos: [...r.pronos],
      })),
    };
    setPools((prev) => [duplicated, ...prev]);
    setPoolToDuplicate(null);
  };

  const handleConfirmDeletePool = () => {
    if (!poolToDelete) return;
    setPools((prev) => prev.filter((p) => p.id !== poolToDelete.id));
    setPoolToDelete(null);
  };

  const validateBeforeDraw = (): boolean => {
    if (missingPronoMatches.length > 0) {
      setForceAlertMissingProno(true);
      const names = missingPronoMatches.map((m) => `« ${m.matchName} »`).join(', ');
      setValidationError(
        missingPronoMatches.length === 1
          ? `Veuillez saisir le pronostic pour le match ${names}.`
          : `Veuillez saisir les pronostics pour les matchs : ${names}.`
      );
      document
        .getElementById(`match-row-${missingPronoMatches[0].rowId}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return false;
    }

    if (missingCornerCountMatches.length > 0) {
      const names = missingCornerCountMatches
        .map((m) => `« ${m.matchName} »`)
        .join(', ');
      setValidationError(
        `Veuillez saisir le nombre de corners pour : ${names}.`
      );
      document
        .getElementById(`match-row-${missingCornerCountMatches[0].rowId}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return false;
    }

    if (missingTeamGoalCountMatches.length > 0) {
      const names = missingTeamGoalCountMatches
        .map((m) => `« ${m.matchName} »`)
        .join(', ');
      setValidationError(
        `Veuillez saisir le nombre de buts pour : ${names}.`
      );
      document
        .getElementById(`match-row-${missingTeamGoalCountMatches[0].rowId}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return false;
    }

    if (missingMatchNameRows.length > 0) {
      const lines = missingMatchNameRows.map((r) => `ligne ${r.rowIndex}`).join(', ');
      setValidationError(`Veuillez saisir le nom du match (${lines}).`);
      document
        .getElementById(`match-row-${missingMatchNameRows[0].rowId}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return false;
    }

    if (validMatches.length < 2) {
      setValidationError(
        'Saisissez au moins 2 matchs distincts avec leurs pronostics pour générer un échantillon.'
      );
      document
        .getElementById('echantillon-section')
        ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return false;
    }

    return true;
  };

  const runDraw = (targetSize: number, baseHistory: DrawHistoryState = history) => {
    if (!validateBeforeDraw()) return;

    const clampedSize = Math.max(2, Math.min(targetSize, validMatches.length));
    const result = generateSmartSample(validMatches, clampedSize, baseHistory);
    setSample(result.sample);
    setHistory(result.nextHistory);
    setCoverageCount(result.coverageCount);
    setCycleIndex(result.cycleIndex);
    setValidationError(null);
  };

  const handleEnterClick = () => {
    if (!validateBeforeDraw()) return;

    setValidationError(null);

    if (!isSamplingOpen) {
      const defaultSize = Math.min(
        validMatches.length >= 5 ? 5 : Math.min(3, validMatches.length),
        validMatches.length
      );
      const initialK = Math.max(2, defaultSize);
      setIsSamplingOpen(true);
      setValidSize(initialK);
      setSizeInput(String(initialK));
      runDraw(initialK, history);
      setTimeout(() => {
        document.getElementById('sample-size-input')?.focus();
        document.getElementById('echantillon-section')?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
        });
      }, 60);
    } else {
      const parsed = parseInt(sizeInput, 10);
      if (Number.isNaN(parsed) || parsed < 2 || parsed > validMatches.length) {
        setValidationError(
          `Veuillez saisir une valeur entre 2 et ${validMatches.length}.`
        );
        return;
      }
      setValidSize(parsed);
      runDraw(parsed, history);
    }
  };

  const handleSizeInputChange = (val: string) => {
    setSizeInput(val);
    if (val.trim() === '') {
      return;
    }
    const parsed = parseInt(val, 10);
    if (Number.isNaN(parsed)) return;

    if (parsed >= 2 && parsed <= validMatches.length) {
      setValidationError(null);
      setValidSize(parsed);
      runDraw(parsed, history);
    } else if (parsed > validMatches.length) {
      setValidationError(
        `Maximum autorisé : ${validMatches.length} matchs saisis.`
      );
    } else if (parsed < 2) {
      setValidationError('La taille minimale d’un échantillon est de 2 matchs.');
    }
  };

  const handleStepSize = (delta: number) => {
    const next = Math.max(2, Math.min(validMatches.length, validSize + delta));
    setValidSize(next);
    setSizeInput(String(next));
    setValidationError(null);
    runDraw(next, history);
  };

  const handleRegenerate = () => {
    if (!validateBeforeDraw()) return;
    const parsed = parseInt(sizeInput, 10);
    const k =
      !Number.isNaN(parsed) && parsed >= 2 && parsed <= validMatches.length
        ? parsed
        : validSize;
    setValidSize(k);
    setSizeInput(String(k));
    runDraw(k, history);
  };

  const handleResetCycle = () => {
    const fresh = createInitialDrawHistory();
    setHistory(fresh);
    runDraw(validSize, fresh);
  };

  const saveSummaryText = `${nonEmptyRowsForSave.length} match${
    nonEmptyRowsForSave.length > 1 ? 's' : ''
  } · ${nonEmptyRowsForSave.reduce((s, r) => s + r.pronos.length, 0)} pronostic${
    nonEmptyRowsForSave.reduce((s, r) => s + r.pronos.length, 0) > 1 ? 's' : ''
  }`;

  return (
    <div className="min-h-dvh bg-[#F8FAFC] dark:bg-[#111827] text-[#0F172A] dark:text-[#F8FAFC] flex flex-col transition-colors">
      {/* Compact Top Bar */}
      <header className="sticky top-0 z-30 h-14 border-b border-[#E2E8F0] dark:border-[#334155]/80 bg-white/90 dark:bg-[#111827]/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 sm:gap-8">
          <button
            type="button"
            onClick={() => setActivePage('saisie')}
            aria-label="PronoRizk — Accueil"
            className="flex flex-col items-center justify-center bg-transparent shrink-0 py-0.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14A0FF] transition-opacity hover:opacity-85"
          >
            <span className="text-[17px] sm:text-[19px] font-extrabold tracking-tight leading-none">
              <span className="text-[#3c7629] dark:text-[#4E9F36]">P</span>
              <span className="text-[#0F172A] dark:text-[#F8FAFC]">rono</span>
              <span className="text-[#3c7629] dark:text-[#4E9F36]">R</span>
              <span className="text-[#0F172A] dark:text-[#F8FAFC]">izk</span>
            </span>
            <span className="mt-1 text-[10px] sm:text-[11px] font-bold tracking-[0.14em] text-[#5C7089] dark:text-[#94A3B8] leading-none font-mono-tabular">
              786 500 319
            </span>
          </button>

          <nav
            aria-label="Navigation principale"
            className="flex items-center gap-4 sm:gap-6 text-xs sm:text-sm font-semibold"
          >
            <button
              type="button"
              onClick={() => setActivePage('saisie')}
              className={`min-h-[40px] border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activePage === 'saisie'
                  ? 'border-[#14A0FF] text-[#0F172A] dark:text-[#F8FAFC]'
                  : 'border-transparent text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]'
              }`}
            >
              Saisie
            </button>
            <button
              type="button"
              onClick={() => setActivePage('pools')}
              className={`min-h-[40px] border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activePage === 'pools'
                  ? 'border-[#14A0FF] text-[#0F172A] dark:text-[#F8FAFC]'
                  : 'border-transparent text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]'
              }`}
            >
              Pools ({pools.length})
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Passer en mode jour' : 'Passer en mode nuit'}
              title={theme === 'dark' ? 'Mode jour' : 'Mode nuit'}
              className="min-h-[40px] min-w-[40px] rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#1A2234] text-[#0F172A] dark:text-[#F8FAFC] hover:border-[#14A0FF] transition-colors flex items-center justify-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14A0FF]"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-[#FF9F1C]" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
              )}
            </button>
            <PWAInstallButton />
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-20">
        {activePage === 'pools' ? (
          <PoolsPage
            pools={pools}
            onUsePool={handleUsePool}
            onRequestDuplicatePool={(pool) => setPoolToDuplicate(pool)}
            onRequestDeletePool={(pool) => setPoolToDelete(pool)}
            onGoToEntry={() => setActivePage('saisie')}
          />
        ) : (
          <>
            {/* Hero Intro */}
            <div className="mb-6 sm:mb-8">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] [text-wrap:balance]">
                Sélecteur aléatoire de matchs et pronostics
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8]">
                <span>Saisie illimitée</span>
                <span aria-hidden="true">·</span>
                <span>30 caractères max par match</span>
                <span aria-hidden="true">·</span>
                <span>Tirage intelligent sans doublons</span>
              </div>
            </div>

            {actionBanner && (
              <div
                role="status"
                className={`mb-5 rounded-xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs ${
                  actionBanner.type === 'success'
                    ? 'border-[#14A0FF]/50 bg-white dark:bg-[#1A2234] text-[#0F172A] dark:text-[#F8FAFC]'
                    : 'border-[#F59E0B] dark:border-[#FBBF24]/60 bg-[#FFFBEB] dark:bg-[#1A2234] text-[#B45309] dark:text-[#FBBF24]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 ${
                      actionBanner.type === 'success'
                        ? 'text-[#0284C7] dark:text-[#14A0FF]'
                        : 'text-[#B45309] dark:text-[#FBBF24]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{actionBanner.text}</span>
                </div>
                {actionBanner.type === 'success' && pools.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setActivePage('pools')}
                    className="font-bold text-[#0284C7] dark:text-[#14A0FF] hover:text-[#0369A1] dark:hover:text-[#38B2FF] underline underline-offset-2 whitespace-nowrap"
                  >
                    Ouvrir les pools
                  </button>
                )}
              </div>
            )}

            {/* Two-Column Responsive Layout with #FF9F1C Divider Line */}
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.35fr)_2px_minmax(0,1fr)] gap-6 lg:gap-7 items-stretch">
              {/* Left Column: Match Entry */}
              <section id="saisie-section" className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 text-sm">
                    <h2 className="text-base sm:text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                      Matchs saisis
                    </h2>
                    <span className="font-mono-tabular text-xs text-[#475569] dark:text-[#94A3B8]">
                      {rows.length} ligne{rows.length > 1 ? 's' : ''} · {validMatches.length} prêt{validMatches.length > 1 ? 's' : ''}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleRequestSavePool}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#14A0FF]/70 bg-[#14A0FF]/10 text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] hover:border-[#14A0FF] hover:bg-[#14A0FF]/20 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <BookmarkPlus className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#14A0FF]" aria-hidden="true" />
                      <span>Enregistrer</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsClearConfirmOpen(true)}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#1A2234] text-xs font-semibold text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:border-[#94A3B8] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Tout effacer</span>
                    </button>
                  </div>
                </div>

                {mergedNames.length > 0 && (
                  <div className="rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1A2234] px-4 py-2.5 text-xs text-[#475569] dark:text-[#94A3B8]">
                    Doublon détecté ({mergedNames.join(', ')}) : leurs pronostics sont automatiquement fusionnés pour ne jamais répéter un même match dans un échantillon.
                  </div>
                )}

                <div className="space-y-3">
                  {rows.map((row, index) => (
                    <MatchRowItem
                      key={row.id}
                      row={row}
                      index={index}
                      canDelete={rows.length > 1}
                      isDuplicateName={duplicateKeySet.has(normalizeMatchName(row.match))}
                      forceAlertMissingProno={forceAlertMissingProno}
                      onChangeMatch={handleChangeMatch}
                      onOpenPronoPicker={setActivePickerRowId}
                      onRemoveProno={handleToggleStandardProno}
                      onDeleteRow={handleDeleteRow}
                    />
                  ))}
                </div>

                {/* Bottom Plus Button */}
                <button
                  type="button"
                  onClick={handleAddRow}
                  className="w-full min-h-[48px] rounded-2xl border border-dashed border-[#CBD5E1] dark:border-[#334155] bg-white/80 dark:bg-[#1A2234]/60 hover:bg-white dark:hover:bg-[#1A2234] hover:border-[#14A0FF] text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC] transition-colors flex items-center justify-center gap-2.5 active:scale-[0.99]"
                >
                  <Plus className="w-5 h-5 text-[#0284C7] dark:text-[#14A0FF]" aria-hidden="true" />
                  <span>Ajouter un match</span>
                </button>
              </section>

              {/* #FF9F1C Divider Line separating Matchs saisis & Échantillon aléatoire */}
              <div
                aria-hidden="true"
                className="h-[2px] w-full lg:h-auto lg:w-[2px] bg-[#FF9F1C] rounded-full self-stretch"
              />

              {/* Right Column: Always-visible Enter + Sample Generator */}
              <div>
                <div className="lg:sticky lg:top-20">
                  <SamplePanel
                    totalUniqueMatches={validMatches.length}
                    incompleteRowsCount={incompleteRowsCount}
                    isSamplingOpen={isSamplingOpen}
                    sizeInput={sizeInput}
                    validSize={validSize}
                    sample={sample}
                    sampleNumber={history.sampleNumber}
                    coverageCount={coverageCount}
                    cycleIndex={cycleIndex}
                    validationError={validationError}
                    onEnterClick={handleEnterClick}
                    onSizeInputChange={handleSizeInputChange}
                    onStepSize={handleStepSize}
                    onRegenerate={handleRegenerate}
                    onResetCycle={handleResetCycle}
                  />
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      {/* Fixed Static Bottom Info Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 h-12 border-t border-[#E2E8F0] dark:border-[#334155] bg-white/95 dark:bg-[#111827]/95 backdrop-blur-md px-4 sm:px-6">
        <div className="max-w-6xl mx-auto h-full flex items-center justify-center sm:justify-between gap-4 text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8]">
          <div className="flex items-center gap-3 sm:gap-4">
            <span>
              Matchs saisis :{' '}
              <strong className="font-mono-tabular font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                {enteredMatchesCount}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Total pronostics saisis :{' '}
              <strong className="font-mono-tabular font-bold text-[#0284C7] dark:text-[#14A0FF]">
                {totalPronosCount}
              </strong>
            </span>
          </div>
          <span className="hidden sm:inline text-xs text-[#475569] dark:text-[#94A3B8]">
            {validMatches.length} match{validMatches.length > 1 ? 's' : ''} unique{validMatches.length > 1 ? 's' : ''} prêt{validMatches.length > 1 ? 's' : ''} au tirage
          </span>
        </div>
      </div>

      {/* Multi-Pronostic Picker Modal */}
      <PronoPickerModal
        isOpen={activePickerRow !== null}
        matchLabel={activePickerRow?.match ?? ''}
        selectedPronos={activePickerRow?.pronos ?? []}
        onToggleStandardProno={(prono) => {
          if (activePickerRow) {
            handleToggleStandardProno(activePickerRow.id, prono);
          }
        }}
        onToggleCornerBase={(base) => {
          if (activePickerRow) {
            handleToggleCornerBase(activePickerRow.id, base);
          }
        }}
        onUpdateCornerCount={(base, count) => {
          if (activePickerRow) {
            handleUpdateCornerCount(activePickerRow.id, base, count);
          }
        }}
        onToggleTeamGoalBase={(base) => {
          if (activePickerRow) {
            handleToggleTeamGoalBase(activePickerRow.id, base);
          }
        }}
        onUpdateTeamGoalCount={(base, count) => {
          if (activePickerRow) {
            handleUpdateTeamGoalCount(activePickerRow.id, base, count);
          }
        }}
        onClearPronos={() => {
          if (activePickerRow) {
            handleClearRowPronos(activePickerRow.id);
          }
        }}
        onClose={() => setActivePickerRowId(null)}
      />

      {/* Confirm Clear All Modal */}
      <ConfirmDialog
        isOpen={isClearConfirmOpen}
        title="Confirmer l’effacement ?"
        message="Tous les matchs saisis, leurs pronostics et l’échantillon généré en cours seront effacés."
        confirmLabel="Tout effacer"
        onConfirm={handleConfirmClearAll}
        onCancel={() => setIsClearConfirmOpen(false)}
      />

      {/* Confirm Delete Pool Modal */}
      <ConfirmDialog
        isOpen={poolToDelete !== null}
        title="Supprimer ce pool ?"
        message={
          poolToDelete
            ? `Le pool « ${poolToDelete.name} » sera supprimé définitivement de cet appareil.`
            : ''
        }
        confirmLabel="Supprimer"
        onConfirm={handleConfirmDeletePool}
        onCancel={() => setPoolToDelete(null)}
      />

      {/* Save Pool Name Modal */}
      <PoolNameModal
        isOpen={isSaveModalOpen}
        mode="save"
        summaryText={saveSummaryText}
        onConfirm={handleConfirmSavePool}
        onClose={() => setIsSaveModalOpen(false)}
      />

      {/* Duplicate Pool Name Modal */}
      <PoolNameModal
        isOpen={poolToDuplicate !== null}
        mode="duplicate"
        summaryText={
          poolToDuplicate
            ? `Copie de « ${poolToDuplicate.name} » (${poolToDuplicate.rows.length} matchs)`
            : ''
        }
        initialName={poolToDuplicate ? `${poolToDuplicate.name} (copie)` : ''}
        forbiddenExactName={poolToDuplicate?.name}
        onConfirm={handleConfirmDuplicatePool}
        onClose={() => setPoolToDuplicate(null)}
      />
    </div>
  );
}
