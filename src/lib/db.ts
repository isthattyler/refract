import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { HistoryEntry, AppSettings } from '@/types';

interface PromptForgeDB extends DBSchema {
  history: {
    key: number;
    value: HistoryEntry;
    indexes: { 'by-timestamp': number };
  };
  settings: {
    key: string;
    value: { key: string; value: unknown };
  };
}

let dbInstance: IDBPDatabase<PromptForgeDB> | null = null;

export async function getDB(): Promise<IDBPDatabase<PromptForgeDB>> {
  if (dbInstance) {
    return dbInstance;
  }

  dbInstance = await openDB<PromptForgeDB>('prompt-forge-db', 1, {
    upgrade(db) {
      // History store
      const historyStore = db.createObjectStore('history', {
        keyPath: 'id',
        autoIncrement: true,
      });
      historyStore.createIndex('by-timestamp', 'timestamp');

      // Settings store
      db.createObjectStore('settings', {
        keyPath: 'key',
      });
    },
  });

  return dbInstance;
}

// History operations
export async function addToHistory(entry: Omit<HistoryEntry, 'id'>): Promise<number> {
  const db = await getDB();
  const id = await db.add('history', entry as HistoryEntry);
  return id as number;
}

export async function getHistory(limit?: number): Promise<HistoryEntry[]> {
  const db = await getDB();
  const index = db.transaction('history').store.index('by-timestamp');
  const all = await index.getAll();
  const sorted = all.sort((a, b) => b.timestamp - a.timestamp);
  return limit ? sorted.slice(0, limit) : sorted;
}

export async function deleteHistoryItem(id: number): Promise<void> {
  const db = await getDB();
  await db.delete('history', id);
}

export async function clearHistory(): Promise<void> {
  const db = await getDB();
  await db.clear('history');
}

// Settings operations
export async function getSetting<T>(key: string, defaultValue: T): Promise<T> {
  const db = await getDB();
  const setting = await db.get('settings', key);
  return setting ? (setting.value as T) : defaultValue;
}

export async function setSetting<T>(key: string, value: T): Promise<void> {
  const db = await getDB();
  await db.put('settings', { key, value });
}

// Bulk operations
export async function pruneHistory(limit: number): Promise<void> {
  const db = await getDB();
  const all = await getHistory();
  if (all.length > limit) {
    const toDelete = all.slice(limit);
    const tx = db.transaction('history', 'readwrite');
    for (const item of toDelete) {
      await tx.store.delete(item.id);
    }
    await tx.done;
  }
}

export async function exportHistory(): Promise<HistoryEntry[]> {
  return getHistory();
}

export async function importHistory(entries: HistoryEntry[]): Promise<void> {
  const db = await getDB();
  const tx = db.transaction('history', 'readwrite');
  for (const entry of entries) {
    await tx.store.put(entry);
  }
  await tx.done;
}
