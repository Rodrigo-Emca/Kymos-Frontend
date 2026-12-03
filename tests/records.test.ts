import { describe, expect, it } from 'vitest';
import { formatTime, WinRecordStore, type StorageLike } from '../src/records';

class MemoryStorage implements StorageLike {
  private readonly data = new Map<string, string>();

  public getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }

  public setItem(key: string, value: string): void {
    this.data.set(key, value);
  }
}

describe('formatTime', () => {
  it('formatea segundos como MM:SS.d correctamente', () => {
    expect(formatTime(0)).toBe('00:00.0');
    expect(formatTime(-5)).toBe('00:00.0');
    expect(formatTime(14.37)).toBe('00:14.3');
    expect(formatTime(65.89)).toBe('01:05.8');
  });
});

describe('WinRecordStore', () => {
  it('registra victorias con puntaje y tiempo, detecta nuevo mejor tiempo y persiste', () => {
    const storage = new MemoryStorage();
    const store = new WinRecordStore(storage);

    expect(store.getBestTimeSeconds()).toBeNull();
    expect(store.getRecords()).toHaveLength(0);

    const first = store.recordVictory(200, 24.567, '2026-12-02T20:00:00.000Z');
    expect(first.isNewBestTime).toBe(true);
    expect(first.bestTimeSeconds).toBe(24.57);
    expect(first.records).toHaveLength(1);

    const second = store.recordVictory(215, 29.1, '2026-12-02T20:02:00.000Z');
    expect(second.isNewBestTime).toBe(false);
    expect(second.bestTimeSeconds).toBe(24.57);
    expect(second.records[0]?.score).toBe(215);

    const third = store.recordVictory(205, 18.42, '2026-12-02T20:05:00.000Z');
    expect(third.isNewBestTime).toBe(true);
    expect(third.bestTimeSeconds).toBe(18.42);

    // Recarga desde el mismo storage y comprueba persistencia
    const reloaded = new WinRecordStore(storage);
    expect(reloaded.getBestTimeSeconds()).toBe(18.42);
    expect(reloaded.getRecords()).toHaveLength(3);
    expect(reloaded.getRecords()[0]?.timeSeconds).toBe(18.42);
  });

  it('conserva el mejor tiempo histórico aunque el historial supere el máximo de 10 entradas', () => {
    const storage = new MemoryStorage();
    const store = new WinRecordStore(storage);

    store.recordVictory(200, 12.34, '2026-12-02T20:00:00.000Z');
    for (let i = 0; i < 12; i++) {
      store.recordVictory(200, 30 + i, `2026-12-02T20:${String(i + 1).padStart(2, '0')}:00.000Z`);
    }

    expect(store.getRecords()).toHaveLength(10);
    expect(store.getBestTimeSeconds()).toBe(12.34);

    const reloaded = new WinRecordStore(storage);
    expect(reloaded.getBestTimeSeconds()).toBe(12.34);
    expect(reloaded.getTopRecords(5)[0]?.timeSeconds).toBe(12.34);
  });

  it('ordena el Top 5 por menor tiempo primero y mayor puntaje en caso de empate', () => {
    const storage = new MemoryStorage();
    const store = new WinRecordStore(storage);

    store.recordVictory(200, 22.5, '2026-12-02T20:01:00.000Z');
    store.recordVictory(205, 18.0, '2026-12-02T20:02:00.000Z');
    store.recordVictory(220, 18.0, '2026-12-02T20:03:00.000Z'); // Mismo tiempo, mejor puntaje
    store.recordVictory(210, 15.2, '2026-12-02T20:04:00.000Z');
    store.recordVictory(200, 30.0, '2026-12-02T20:05:00.000Z');
    store.recordVictory(215, 19.4, '2026-12-02T20:06:00.000Z');
    store.recordVictory(200, 25.0, '2026-12-02T20:07:00.000Z');

    const top5 = store.getTopRecords(5);
    expect(top5).toHaveLength(5);
    expect(top5.map((r) => [r.timeSeconds, r.score])).toEqual([
      [15.2, 210],
      [18.0, 220],
      [18.0, 205],
      [19.4, 215],
      [22.5, 200],
    ]);

    const reloaded = new WinRecordStore(storage);
    expect(reloaded.getTopRecords(5).map((r) => [r.timeSeconds, r.score])).toEqual([
      [15.2, 210],
      [18.0, 220],
      [18.0, 205],
      [19.4, 215],
      [22.5, 200],
    ]);
  });

  it('tolera datos corruptos en storage sin lanzar errores', () => {
    const storage = new MemoryStorage();
    storage.setItem('videojuego_2d_win_records', '{json-invalido');

    const store = new WinRecordStore(storage);
    expect(store.getBestTimeSeconds()).toBeNull();
    expect(store.getRecords()).toHaveLength(0);
  });
});
