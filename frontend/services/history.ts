
import { PredictionRecord, PredictionResult } from '../types';

const STORAGE_KEY = 'pixis_prediction_history';
const MAX_HISTORY = 50;

export const historyService = {
  addEntry: (
    userId: string,
    imageName: string, 
    modelId: string, 
    modelName: string, 
    results: PredictionResult[],
    thumbnail?: string
  ) => {
    if (results.length === 0) return;
    const top = results.sort((a, b) => b.score - a.score)[0];

    const entry: PredictionRecord = {
      id: crypto.randomUUID(),
      userId,
      timestamp: Date.now(),
      imageName,
      modelId,
      modelName,
      prediction: top.label,
      confidence: top.score,
      thumbnail 
    };

    const current = historyService.getAllHistory();
    const updated = [entry, ...current].slice(0, MAX_HISTORY * 2); // Keep buffer in storage
    
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.warn("LocalStorage full", e);
    }
  },

  getAllHistory: (): PredictionRecord[] => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  },

  getUserHistory: (userId: string): PredictionRecord[] => {
    return historyService.getAllHistory().filter(item => item.userId === userId).slice(0, MAX_HISTORY);
  },

  clearHistory: (userId: string) => {
    const current = historyService.getAllHistory();
    const remaining = current.filter(item => item.userId !== userId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(remaining));
  }
};
