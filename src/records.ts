import type { WinRecord } from './types';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface RecordVictoryResult {
  record: WinRecord;
  isNewBestTime: boolean;
  bestTimeSeconds: number;
  records: readonly WinRecord[];
  topRecords: readonly WinRecord[];
}

interface StoredWinData {
  bestTimeSeconds: number | null;
  records: WinRecord[];
  topRecords: WinRecord[];
}

const WIN_RECORDS_STORAGE_KEY = 'videojuego_2d_win_records';
const MAX_STORED_RECORDS = 10;
const MAX_TOP_RECORDS = 5;

/**
 * Formatea una duración en segundos como MM:SS.d (ej. 01:08.4).
 */
export function formatTime(seconds: number): string {
  const safeSeconds = Number.isFinite(seconds) && seconds > 0 ? seconds : 0;
  const totalTenths = Math.floor(safeSeconds * 10);
  const tenths = totalTenths % 10;
  const totalWholeSeconds = Math.floor(totalTenths / 10);
  const mins = Math.floor(totalWholeSeconds / 60);
  const secs = totalWholeSeconds % 60;

  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
}

/**
 * Compara dos victorias para el ranking: menor tiempo primero;
 * ante empate en tiempo, mayor puntaje primero; luego más antiguo primero.
 */
export function compareWinRecords(a: WinRecord, b: WinRecord): number {
  if (a.timeSeconds !== b.timeSeconds) {
    return a.timeSeconds - b.timeSeconds;
  }
  if (a.score !== b.score) {
    return b.score - a.score;
  }
  return a.completedAt.localeCompare(b.completedAt);
}

function isValidWinRecord(item: unknown): item is WinRecord {
  if (!item || typeof item !== 'object') return false;
  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.score === 'number' &&
    Number.isFinite(candidate.score) &&
    typeof candidate.timeSeconds === 'number' &&
    Number.isFinite(candidate.timeSeconds) &&
    candidate.timeSeconds >= 0 &&
    typeof candidate.completedAt === 'string'
  );
}

function buildTopRecords(candidates: readonly WinRecord[], limit = MAX_TOP_RECORDS): WinRecord[] {
  const seen = new Set<string>();
  const unique: WinRecord[] = [];

  for (const item of candidates) {
    const key = `${item.completedAt}|${item.timeSeconds}|${item.score}`;
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(item);
    }
  }

  return unique.sort(compareWinRecords).slice(0, limit);
}

export class WinRecordStore {
  private readonly storage: StorageLike | null;
  private bestTimeSeconds: number | null;
  private records: WinRecord[];
  private topRecords: WinRecord[];

  constructor(storage: StorageLike | null = getBrowserStorage()) {
    this.storage = storage;
    const loaded = this.load();
    this.bestTimeSeconds = loaded.bestTimeSeconds;
    this.records = loaded.records;
    this.topRecords = loaded.topRecords;
  }

  public recordVictory(
    score: number,
    timeSeconds: number,
    completedAt: string = new Date().toISOString()
  ): RecordVictoryResult {
    const roundedTime = Math.round(Math.max(0, timeSeconds) * 100) / 100;
    const isNewBestTime = this.bestTimeSeconds === null || roundedTime < this.bestTimeSeconds;

    if (isNewBestTime) {
      this.bestTimeSeconds = roundedTime;
    }

    const record: WinRecord = {
      score,
      timeSeconds: roundedTime,
      completedAt,
    };

    // Inserta el registro más reciente al inicio y mantiene el historial acotado
    this.records = [record, ...this.records].slice(0, MAX_STORED_RECORDS);
    // Actualiza el Top 5 histórico independientemente del recorte cronológico
    this.topRecords = buildTopRecords([...this.topRecords, record], MAX_TOP_RECORDS);
    this.save();

    return {
      record,
      isNewBestTime,
      bestTimeSeconds: this.bestTimeSeconds ?? roundedTime,
      records: this.records,
      topRecords: this.topRecords,
    };
  }

  public getRecords(): readonly WinRecord[] {
    return this.records;
  }

  public getTopRecords(limit = MAX_TOP_RECORDS): readonly WinRecord[] {
    return limit >= this.topRecords.length ? this.topRecords : this.topRecords.slice(0, limit);
  }

  public getBestTimeSeconds(): number | null {
    return this.bestTimeSeconds;
  }

  private load(): StoredWinData {
    if (!this.storage) {
      return { bestTimeSeconds: null, records: [], topRecords: [] };
    }

    try {
      const raw = this.storage.getItem(WIN_RECORDS_STORAGE_KEY);
      if (!raw) return { bestTimeSeconds: null, records: [], topRecords: [] };

      const parsed: unknown = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') {
        return { bestTimeSeconds: null, records: [], topRecords: [] };
      }

      const rawRecords = Array.isArray(parsed)
        ? parsed
        : Array.isArray((parsed as Record<string, unknown>).records)
          ? ((parsed as Record<string, unknown>).records as unknown[])
          : [];

      const rawTopRecords =
        !Array.isArray(parsed) && Array.isArray((parsed as Record<string, unknown>).topRecords)
          ? ((parsed as Record<string, unknown>).topRecords as unknown[])
          : [];

      const validRecords = rawRecords.filter(isValidWinRecord).slice(0, MAX_STORED_RECORDS);
      const validTop = buildTopRecords(
        [...rawTopRecords.filter(isValidWinRecord), ...validRecords],
        MAX_TOP_RECORDS
      );

      const storedBest = !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>).bestTimeSeconds
        : null;

      let bestTimeSeconds =
        typeof storedBest === 'number' && Number.isFinite(storedBest) && storedBest >= 0
          ? storedBest
          : null;

      for (const rec of validTop) {
        if (bestTimeSeconds === null || rec.timeSeconds < bestTimeSeconds) {
          bestTimeSeconds = rec.timeSeconds;
        }
      }

      return { bestTimeSeconds, records: validRecords, topRecords: validTop };
    } catch {
      return { bestTimeSeconds: null, records: [], topRecords: [] };
    }
  }

  private save(): void {
    if (!this.storage) {
      return;
    }
    try {
      const payload: StoredWinData = {
        bestTimeSeconds: this.bestTimeSeconds,
        records: this.records,
        topRecords: this.topRecords,
      };
      this.storage.setItem(WIN_RECORDS_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignora si el almacenamiento no está disponible
    }
  }
}

function getBrowserStorage(): StorageLike | null {
  try {
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
}
