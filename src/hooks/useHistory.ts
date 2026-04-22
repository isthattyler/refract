import { useState, useCallback, useEffect } from 'react';
import { HistoryEntry } from '@/types';
import { 
  getHistory, 
  addToHistory as dbAddToHistory, 
  deleteHistoryItem as dbDeleteHistoryItem,
  clearHistory as dbClearHistory,
  pruneHistory,
} from '@/lib/db';
import { useAppStore } from '@/stores/app-store';

export function useHistory() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const historyLimit = useAppStore((state) => state.historyLimit);

  const loadHistory = useCallback(async () => {
    try {
      setLoading(true);
      const items = await getHistory(historyLimit);
      setHistory(items);
    } catch (error) {
      console.error('Failed to load history:', error);
      setHistory([]);
    } finally {
      setLoading(false);
    }
  }, [historyLimit]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const addToHistory = useCallback(async (entry: Omit<HistoryEntry, 'id'>) => {
    try {
      const id = await dbAddToHistory(entry);
      await loadHistory();
      await pruneHistory(historyLimit);
      return id;
    } catch (error) {
      console.error('Failed to add to history:', error);
      throw error;
    }
  }, [loadHistory, historyLimit]);

  const deleteHistoryItem = useCallback(async (id: number) => {
    try {
      await dbDeleteHistoryItem(id);
      await loadHistory();
    } catch (error) {
      console.error('Failed to delete history item:', error);
      throw error;
    }
  }, [loadHistory]);

  const clearAllHistory = useCallback(async () => {
    try {
      await dbClearHistory();
      await loadHistory();
    } catch (error) {
      console.error('Failed to clear history:', error);
      throw error;
    }
  }, [loadHistory]);

  return {
    history,
    loading,
    addToHistory,
    deleteHistoryItem,
    clearAllHistory,
    refresh: loadHistory,
  };
}
