
import React from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';
import { ModelMetadata } from '../../types';

interface ModelMetricsProps {
  model: ModelMetadata;
}

export const ModelMetrics: React.FC<ModelMetricsProps> = ({ model }) => {

  if (!model.metrics) return <div className="text-slate-500">No metrics available for this model.</div>;
  const { history = [], confusion_matrix } = model.metrics;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Training Curves */}
      {history && history.length > 0 ? (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Accuracy Chart */}
          <div className="bg-white dark:bg-surface p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Training vs Validation Accuracy</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={history} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorTrain" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#14b8a6" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e42" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#f59e42" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="epoch" tick={{fontSize: 12, fill: '#94a3b8'}} />
                  <YAxis tick={{fontSize: 12, fill: '#94a3b8'}} />
                  <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }} />
                  <Legend />
                  <Area type="monotone" dataKey="train_acc" name="Train Acc" stroke="#14b8a6" fillOpacity={1} fill="url(#colorTrain)" strokeWidth={2} dot={false} />
                  <Area type="monotone" dataKey="val_acc" name="Val Acc" stroke="#f59e42" fillOpacity={1} fill="url(#colorVal)" strokeWidth={2} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          {/* Loss Chart */}
          <div className="bg-white dark:bg-surface p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Training vs Validation Loss</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={history} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.1} />
                  <XAxis dataKey="epoch" tick={{fontSize: 12, fill: '#94a3b8'}} />
                  <YAxis tick={{fontSize: 12, fill: '#94a3b8'}} />
                  <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }} />
                  <Legend />
                  <Line type="monotone" dataKey="train_loss" name="Train Loss" stroke="#3b82f6" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="val_loss" name="Val Loss" stroke="#ef4444" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-slate-500">No training history available for this model.</div>
      )}

      {/* Confusion Matrix */}
      <div className="bg-white dark:bg-surface p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Confusion Matrix</h3>
        {confusion_matrix && Array.isArray(confusion_matrix.labels) && Array.isArray(confusion_matrix.matrix) ? (
          <div className="flex justify-center">
            <div className="relative">
              <div className="absolute -left-8 top-1/2 -translate-y-1/2 -rotate-90 text-sm font-semibold text-slate-500">True Label</div>
              <div className="absolute left-1/2 -top-8 -translate-x-1/2 text-sm font-semibold text-slate-500">Predicted Label</div>
              <div className="grid gap-1" style={{ gridTemplateColumns: `auto repeat(${confusion_matrix.labels.length}, minmax(80px, 1fr))` }}>
                <div className="h-10"></div>
                {confusion_matrix.labels.map((label) => (
                  <div key={label} className="h-10 flex items-center justify-center font-medium text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 rounded">
                    {label}
                  </div>
                ))}
                {confusion_matrix.matrix.map((row, i) => (
                  <React.Fragment key={i}>
                    <div className="h-20 flex items-center justify-end pr-4 font-medium text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 rounded">
                      {confusion_matrix.labels[i]}
                    </div>
                    {row.map((val, j) => {
                      const rowSum = row.reduce((a, b) => a + b, 0);
                      const intensity = rowSum > 0 ? val / rowSum : 0;
                      const isDiagonal = i === j;
                      const baseColor = isDiagonal ? '16, 185, 129' : '239, 68, 68';
                      return (
                        <div
                          key={j}
                          className="h-20 flex items-center justify-center rounded relative"
                          style={{
                            backgroundColor: `rgba(${baseColor},${0.15 + 0.7 * intensity})`,
                            color: isDiagonal ? '#059669' : '#ef4444',
                            fontWeight: isDiagonal ? 700 : 500,
                          }}
                        >
                          {val}
                          <div className="absolute bottom-1 right-1 text-[10px] opacity-60">
                            {(intensity * 100).toFixed(1)}%
                          </div>
                        </div>
                      );
                    })}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-slate-500">No confusion matrix available for this model.</div>
        )}
      </div>
    </div>
  );
};
