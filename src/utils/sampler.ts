export const MAX_MATCH_LENGTH = 30;
export const INITIAL_ROW_COUNT = 4;

export const CORNER_PRONOSTICS = [
  'N Corners 1',
  'N Corners 2',
  'N Corners 1 MT',
  'N Corners 2 MT',
  'N Global Corners',
  'N Global Corners MT',
] as const;

export const TEAM_GOAL_PRONOSTICS = [
  'Total but 1 MT',
  'Total but 2 MT',
  'Total but 1',
  'Total but 2',
] as const;

export type CornerPronosticBase = (typeof CORNER_PRONOSTICS)[number];
export type TeamGoalPronosticBase = (typeof TEAM_GOAL_PRONOSTICS)[number];
export type Pronostic = string;

export interface PronoOption {
  label: string;
  value: string;
}

export interface PronoGroup {
  label: string;
  items: readonly PronoOption[];
  isCornerGroup?: boolean;
  isTeamGoalsGroup?: boolean;
  columns?: 2 | 3 | 5;
}

export const PRONO_GROUPS: readonly PronoGroup[] = [
  {
    label: 'Temps réglementaire',
    columns: 5,
    items: [
      { label: '1', value: '1' },
      { label: 'X', value: 'X' },
      { label: '2', value: '2' },
      { label: 'BB', value: 'BB' },
      { label: 'SB', value: 'SB' },
    ],
  },
  {
    label: 'Mi-temps (MT)',
    columns: 5,
    items: [
      { label: '1 MT', value: '1 MT' },
      { label: 'X MT', value: 'X MT' },
      { label: '2 MT', value: '2 MT' },
      { label: 'BB MT', value: 'BB MT' },
      { label: 'SB MT', value: 'SB MT' },
    ],
  },
  {
    label: 'Double chance',
    columns: 3,
    items: [
      { label: '1X', value: '1X' },
      { label: 'X2', value: 'X2' },
      { label: '12', value: '12' },
    ],
  },
  {
    label: 'Total de buts',
    columns: 3,
    items: [
      { label: '+0.5', value: '+0.5' },
      { label: '+1.5', value: '+1.5' },
      { label: '+2.5', value: '+2.5' },
      { label: '-0.5', value: '-0.5' },
      { label: '-1.5', value: '-1.5' },
      { label: '-2.5', value: '-2.5' },
    ],
  },
  {
    label: 'Total de buts MT',
    columns: 3,
    items: [
      { label: '+0.5', value: '+0.5 MT' },
      { label: '+1.5', value: '+1.5 MT' },
      { label: '+2.5', value: '+2.5 MT' },
      { label: '-0.5', value: '-0.5 MT' },
      { label: '-1.5', value: '-1.5 MT' },
      { label: '-2.5', value: '-2.5 MT' },
    ],
  },
  {
    label: 'But PLUS',
    columns: 2,
    items: [
      { label: '(1) PLUS', value: '(1) PLUS' },
      { label: '(2) PLUS', value: '(2) PLUS' },
      { label: '(3) PLUS', value: '(3) PLUS' },
      { label: '(4) PLUS', value: '(4) PLUS' },
    ],
  },
  {
    label: 'But PLUS MT',
    columns: 2,
    items: [
      { label: '(1) PLUS', value: '(1) PLUS MT' },
      { label: '(2) PLUS', value: '(2) PLUS MT' },
      { label: '(3) PLUS', value: '(3) PLUS MT' },
      { label: '(4) PLUS', value: '(4) PLUS MT' },
    ],
  },
  {
    label: 'Total but Équipes',
    columns: 2,
    isTeamGoalsGroup: true,
    items: [
      { label: 'Total but 1 MT', value: 'Total but 1 MT' },
      { label: 'Total but 2 MT', value: 'Total but 2 MT' },
      { label: 'Total but 1', value: 'Total but 1' },
      { label: 'Total but 2', value: 'Total but 2' },
    ],
  },
  {
    label: 'Mi-temps / Fin de match',
    columns: 5,
    items: [
      { label: '1/1', value: '1/1' },
      { label: '1/X', value: '1/X' },
      { label: '1/2', value: '1/2' },
      { label: 'X/1', value: 'X/1' },
      { label: 'X/X', value: 'X/X' },
      { label: 'X/2', value: 'X/2' },
      { label: '2/1', value: '2/1' },
      { label: '2/X', value: '2/X' },
      { label: '2/2', value: '2/2' },
    ],
  },
  {
    label: 'Qualification',
    columns: 2,
    items: [
      { label: 'EQ Qualifié 1', value: 'EQ Qualifié 1' },
      { label: 'EQ Qualifié 2', value: 'EQ Qualifié 2' },
    ],
  },
  {
    label: 'Corners (avec nombre)',
    columns: 2,
    isCornerGroup: true,
    items: [
      { label: 'N Corners 1', value: 'N Corners 1' },
      { label: 'N Corners 2', value: 'N Corners 2' },
      { label: 'N Corners 1 MT', value: 'N Corners 1 MT' },
      { label: 'N Corners 2 MT', value: 'N Corners 2 MT' },
      { label: 'N Global Corners', value: 'N Global Corners' },
      { label: 'N Global Corners MT', value: 'N Global Corners MT' },
    ],
  },
];

export function normalizePronosticDecimal(value: string): string {
  return value.replace(/(\d),(\d)/g, '$1.$2');
}

export function isCornerBase(value: string): value is CornerPronosticBase {
  return (CORNER_PRONOSTICS as readonly string[]).includes(value);
}

export function formatCornerProno(base: CornerPronosticBase, rawCount: string): string {
  const cleaned = rawCount.trim().replace(/,/g, '.');
  if (!cleaned) return base;
  const suffix = base.replace(/^N\s+/, '');
  return `${cleaned} ${suffix}`;
}

export function parseCornerProno(
  value: string
): { base: CornerPronosticBase; count: string } | null {
  if (isCornerBase(value)) {
    return { base: value, count: '' };
  }
  const match = value.match(
    /^(\d+(?:[.,]\d+)?)\s+(Global Corners(?:\s+MT)?|Corners (?:1|2)(?:\s+MT)?)$/
  );
  if (!match) return null;
  const candidateBase = `N ${match[2]}`;
  if (isCornerBase(candidateBase)) {
    return { base: candidateBase, count: match[1] };
  }
  return null;
}

export function isPendingCornerProno(value: string): boolean {
  return isCornerBase(value);
}

export function isTeamGoalBase(value: string): value is TeamGoalPronosticBase {
  return (TEAM_GOAL_PRONOSTICS as readonly string[]).includes(value);
}

export function formatTeamGoalProno(base: TeamGoalPronosticBase, rawCount: string): string {
  const cleaned = rawCount.trim().replace(/,/g, '.');
  if (!cleaned) return base;
  return `${base} : ${cleaned}`;
}

export function parseTeamGoalProno(
  value: string
): { base: TeamGoalPronosticBase; count: string } | null {
  if (isTeamGoalBase(value)) {
    return { base: value, count: '' };
  }
  const match = value.match(
    /^(Total but (?:1|2)(?:\s+MT)?)\s*:\s*(\d+(?:[.,]\d+)?)$/
  );
  if (!match) return null;
  if (isTeamGoalBase(match[1])) {
    return { base: match[1], count: match[2] };
  }
  return null;
}

export function isPendingTeamGoalProno(value: string): boolean {
  return isTeamGoalBase(value);
}

export interface MatchRow {
  id: string;
  match: string;
  pronos: Pronostic[];
}

export interface SavedPool {
  id: string;
  name: string;
  createdAt: string;
  rows: { match: string; pronos: Pronostic[] }[];
}

export interface UniqueMatch {
  key: string;
  displayName: string;
  pronos: Pronostic[];
  sourceRowCount: number;
}

export interface SampleItem {
  matchKey: string;
  matchName: string;
  prono: Pronostic;
  availablePronos: Pronostic[];
}

export interface DrawHistoryState {
  matchDrawCounts: Record<string, number>;
  pairDrawCounts: Record<string, number>;
  lastMatchKeys: string[];
  recentSignatures: string[];
  sampleNumber: number;
}

export function createInitialDrawHistory(): DrawHistoryState {
  return {
    matchDrawCounts: {},
    pairDrawCounts: {},
    lastMatchKeys: [],
    recentSignatures: [],
    sampleNumber: 0,
  };
}

export function normalizeMatchName(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, ' ');
}

export function buildUniqueMatchPool(rows: MatchRow[]): {
  validMatches: UniqueMatch[];
  mergedNames: string[];
  missingPronoMatches: { rowId: string; matchName: string }[];
  missingMatchNameRows: { rowId: string; rowIndex: number }[];
  missingCornerCountMatches: { rowId: string; matchName: string }[];
  missingTeamGoalCountMatches: { rowId: string; matchName: string }[];
  incompleteRowsCount: number;
} {
  const map = new Map<string, UniqueMatch>();
  const mergedNamesSet = new Set<string>();
  const missingPronoMatches: { rowId: string; matchName: string }[] = [];
  const missingMatchNameRows: { rowId: string; rowIndex: number }[] = [];
  const missingCornerCountMatches: { rowId: string; matchName: string }[] = [];
  const missingTeamGoalCountMatches: { rowId: string; matchName: string }[] = [];
  let incompleteRowsCount = 0;

  rows.forEach((row, idx) => {
    const trimmed = row.match.trim().toUpperCase();
    if (!trimmed && row.pronos.length === 0) {
      return;
    }

    if (trimmed && row.pronos.length === 0) {
      incompleteRowsCount += 1;
      missingPronoMatches.push({ rowId: row.id, matchName: trimmed });
      return;
    }

    if (!trimmed && row.pronos.length > 0) {
      incompleteRowsCount += 1;
      missingMatchNameRows.push({ rowId: row.id, rowIndex: idx + 1 });
      return;
    }

    const readyPronos = row.pronos.filter(
      (p) => !isPendingCornerProno(p) && !isPendingTeamGoalProno(p)
    );
    const hasPendingCorner = row.pronos.some((p) => isPendingCornerProno(p));
    const hasPendingTeamGoal = row.pronos.some((p) => isPendingTeamGoalProno(p));

    if (hasPendingCorner) {
      missingCornerCountMatches.push({ rowId: row.id, matchName: trimmed });
    }
    if (hasPendingTeamGoal) {
      missingTeamGoalCountMatches.push({ rowId: row.id, matchName: trimmed });
    }
    if ((hasPendingCorner || hasPendingTeamGoal) && readyPronos.length === 0) {
      incompleteRowsCount += 1;
      return;
    }

    const key = normalizeMatchName(trimmed);
    const existing = map.get(key);
    if (existing) {
      mergedNamesSet.add(existing.displayName);
      const pronoSet = new Set<Pronostic>(existing.pronos);
      for (const p of readyPronos) {
        pronoSet.add(p);
      }
      existing.pronos = Array.from(pronoSet);
      existing.sourceRowCount += 1;
    } else {
      map.set(key, {
        key,
        displayName: trimmed,
        pronos: Array.from(new Set(readyPronos)),
        sourceRowCount: 1,
      });
    }
  });

  return {
    validMatches: Array.from(map.values()),
    mergedNames: Array.from(mergedNamesSet),
    missingPronoMatches,
    missingMatchNameRows,
    missingCornerCountMatches,
    missingTeamGoalCountMatches,
    incompleteRowsCount,
  };
}

function cryptoRandomFloat(): number {
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.getRandomValues) {
    const buf = new Uint32Array(1);
    globalThis.crypto.getRandomValues(buf);
    return buf[0] / 4294967296;
  }
  return Math.random();
}

function fisherYatesShuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(cryptoRandomFloat() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildSignature(items: readonly SampleItem[]): string {
  return [...items]
    .sort((a, b) => a.matchKey.localeCompare(b.matchKey))
    .map((item) => `${item.matchKey}=>${item.prono}`)
    .join('|');
}

function buildCandidateOrder(
  pool: readonly UniqueMatch[],
  history: DrawHistoryState
): UniqueMatch[] {
  const lastSet = new Set(history.lastMatchKeys);
  const byTier = new Map<number, UniqueMatch[]>();

  for (const match of pool) {
    const count = history.matchDrawCounts[match.key] ?? 0;
    const list = byTier.get(count);
    if (list) {
      list.push(match);
    } else {
      byTier.set(count, [match]);
    }
  }

  const sortedTiers = Array.from(byTier.keys()).sort((a, b) => a - b);
  const ordered: UniqueMatch[] = [];

  for (const tier of sortedTiers) {
    const group = byTier.get(tier)!;
    const freshFromLast = fisherYatesShuffle(group.filter((m) => !lastSet.has(m.key)));
    const repeatedFromLast = fisherYatesShuffle(group.filter((m) => lastSet.has(m.key)));
    ordered.push(...freshFromLast, ...repeatedFromLast);
  }

  return ordered;
}

function pickBalancedProno(
  match: UniqueMatch,
  pairDrawCounts: Record<string, number>
): Pronostic {
  if (match.pronos.length === 1) {
    return match.pronos[0];
  }

  let minCount = Infinity;
  for (const prono of match.pronos) {
    const count = pairDrawCounts[`${match.key}::${prono}`] ?? 0;
    if (count < minCount) {
      minCount = count;
    }
  }

  const leastUsed = match.pronos.filter(
    (prono) => (pairDrawCounts[`${match.key}::${prono}`] ?? 0) === minCount
  );
  const shuffled = fisherYatesShuffle(leastUsed);
  return shuffled[0];
}

export function generateSmartSample(
  pool: readonly UniqueMatch[],
  sampleSize: number,
  history: DrawHistoryState
): {
  sample: SampleItem[];
  nextHistory: DrawHistoryState;
  coverageCount: number;
  cycleIndex: number;
} {
  const k = Math.max(2, Math.min(sampleSize, pool.length));
  const recentSet = new Set(history.recentSignatures);

  let bestSample: SampleItem[] = [];
  const maxAttempts = 12;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const orderedMatches = buildCandidateOrder(pool, history);
    const chosenMatches = orderedMatches.slice(0, k);
    const displayOrdered = fisherYatesShuffle(chosenMatches);

    const candidate: SampleItem[] = displayOrdered.map((m) => ({
      matchKey: m.key,
      matchName: m.displayName,
      prono: pickBalancedProno(m, history.pairDrawCounts),
      availablePronos: m.pronos,
    }));

    const sig = buildSignature(candidate);
    bestSample = candidate;
    if (!recentSet.has(sig)) {
      break;
    }
  }

  const nextMatchCounts: Record<string, number> = { ...history.matchDrawCounts };
  const nextPairCounts: Record<string, number> = { ...history.pairDrawCounts };

  for (const item of bestSample) {
    nextMatchCounts[item.matchKey] = (nextMatchCounts[item.matchKey] ?? 0) + 1;
    const pairKey = `${item.matchKey}::${item.prono}`;
    nextPairCounts[pairKey] = (nextPairCounts[pairKey] ?? 0) + 1;
  }

  const finalSig = buildSignature(bestSample);
  const nextRecent = [...history.recentSignatures.slice(-19), finalSig];

  const countsInPool = pool.map((m) => nextMatchCounts[m.key] ?? 0);
  const minTier = countsInPool.length > 0 ? Math.min(...countsInPool) : 0;
  const coveredInCurrentCycle = countsInPool.filter((c) => c > minTier).length;
  const coverageCount =
    coveredInCurrentCycle === 0 && minTier > 0 ? pool.length : coveredInCurrentCycle;
  const cycleIndex =
    coveredInCurrentCycle === 0 && minTier > 0 ? minTier : minTier + 1;

  return {
    sample: bestSample,
    nextHistory: {
      matchDrawCounts: nextMatchCounts,
      pairDrawCounts: nextPairCounts,
      lastMatchKeys: bestSample.map((s) => s.matchKey),
      recentSignatures: nextRecent,
      sampleNumber: history.sampleNumber + 1,
    },
    coverageCount,
    cycleIndex,
  };
}
