
import React, { useEffect, useState } from 'react';
import { Clock, Trash2 } from 'lucide-react';
import { PredictionRecord } from '../../types';
import { historyService } from '../../services/history';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';

export const HistoryList: React.FC = () => {
  const [history, setHistory] = useState<PredictionRecord[]>([]);
  const { user } = useAuth();

  const loadHistory = () => {
    if (user) {
      setHistory(historyService.getUserHistory(user.id));
    }
  };

  useEffect(() => {
    loadHistory();
    const interval = setInterval(loadHistory, 2000);
    return () => clearInterval(interval);
  }, [user]);

  const handleClear = () => {
    if (user && confirm('Are you sure you want to clear your history?')) {
      historyService.clearHistory(user.id);
      loadHistory();
    }
  };

  if (history.length === 0) {
    return (
      <div className="text-center p-8 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl">
        <Clock className="w-8 h-8 text-slate-300 mx-auto mb-2" />
        <p className="text-slate-500">No prediction history found.</p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-surface rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden animate-fade-in">
      <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
        <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Clock className="w-4 h-4 text-primary" />
          Recent Predictions
        </h3>
        <Button variant="ghost" size="sm" onClick={handleClear} className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20">
          <Trash2 className="w-4 h-4 mr-1" /> Clear
        </Button>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-medium">
            <tr>
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">Image</th>
              <th className="px-4 py-3">Model</th>
              <th className="px-4 py-3">Prediction</th>
              <th className="px-4 py-3">Confidence</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
            {history.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <td className="px-4 py-3 text-slate-500">
                  {new Date(item.timestamp).toLocaleTimeString()} <span className="text-xs text-slate-400">{new Date(item.timestamp).toLocaleDateString()}</span>
                </td>
                <td className="px-4 py-3 text-slate-900 dark:text-white font-medium truncate max-w-[150px]" title={item.imageName}>
                  {item.imageName}
                </td>
                <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                  {item.modelName}
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium
                    ${item.prediction === 'FAKE' 
                      ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' 
                      : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                    }`}>
                    {item.prediction}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                  {(item.confidence * 100).toFixed(1)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
