
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, TrendingUp, Brain, Activity, Info } from 'lucide-react';
import { useModel } from '../context/ModelContext';
import { ModelMetrics } from '../components/features/ModelMetrics';
import { Button } from '../components/ui/Button';

export const Home: React.FC = () => {
  const { models, isLoading } = useModel();
  const [activeModelId, setActiveModelId] = useState<string | null>(null);

  // Default to first model if available and none selected
  if (!activeModelId && models.length > 0) {
    setActiveModelId(models[0].id);
  }

  const activeModel = models.find(m => m.id === activeModelId);

  return (
    <div className="min-h-screen pb-12 animate-fade-in">
      {/* Dashboard Header */}
      <div className="bg-white dark:bg-surface border-b border-slate-200 dark:border-slate-800 pt-12 pb-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Model Performance Dashboard
              </h1>
              <p className="mt-2 text-lg text-slate-600 dark:text-slate-400">
                Monitor the HOG Classifier, Cross-Check model, and CNN Visualizer metrics.
              </p>
            </div>
            <Link to="/explorer">
              <Button size="lg" className="shadow-lg shadow-primary/20 group">
                Start Analysis
                <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>

          {/* Quick Stats Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center gap-4">
              <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400">
                <Brain className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Ensemble Size</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{isLoading ? '-' : models.length}</p>
              </div>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center gap-4">
              <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg text-green-600 dark:text-green-400">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Peak Accuracy</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">
                  {isLoading ? '-' : `${Math.max(...models.map(m => m.metrics?.accuracy || 0)) * 100}%`}
                </p>
              </div>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center gap-4">
              <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-lg text-orange-600 dark:text-orange-400">
                <Activity className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Mean Val Loss</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">0.145</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {isLoading ? (
          <div className="h-64 flex items-center justify-center">
             <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-8">
            
            {/* Sidebar: Model List */}
            <div className="lg:col-span-3 space-y-4">
              <h2 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">
                Inspect Model Metrics
              </h2>
              {models.map((model) => (
                <button
                  key={model.id}
                  onClick={() => setActiveModelId(model.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-all duration-200 group relative overflow-hidden ${
                    activeModelId === model.id
                      ? 'bg-white dark:bg-surface border-primary shadow-md ring-1 ring-primary'
                      : 'bg-white dark:bg-surface border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-1">
                       <span className={`font-bold ${activeModelId === model.id ? 'text-primary' : 'text-slate-900 dark:text-white'}`}>
                         {model.name}
                       </span>
                       {activeModelId === model.id && <Activity className="w-4 h-4 text-primary" />}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-2">
                      {model.description}
                    </p>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                        Acc: {(model.metrics?.accuracy! * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                  
                  {/* Active Indicator Background */}
                  {activeModelId === model.id && (
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-100" />
                  )}
                </button>
              ))}
            </div>

            {/* Main Chart Area */}
            <div className="lg:col-span-9">
              {activeModel ? (
                <>
                   <div className="mb-6 flex items-center justify-between">
                      <div>
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                          {activeModel.name} <span className="text-slate-400 font-light">Metrics</span>
                        </h2>
                        <p className="text-sm text-slate-500">{activeModel.id}</p>
                      </div>
                      <div className="flex gap-2">
                         <span className="px-3 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                           Epochs: {Array.isArray(activeModel.metrics?.history) ? activeModel.metrics.history.length : 0}
                         </span>
                         <span className="px-3 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                           Input: {activeModel.input_size.join('x')}
                         </span>
                      </div>
                   </div>
                   
                   <div className="bg-slate-50 dark:bg-slate-900/50 p-1 rounded-2xl">
                      <ModelMetrics model={activeModel} />
                   </div>
                </>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 p-12 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl">
                  <Info className="w-12 h-12 mb-4 opacity-50" />
                  <p>Select a model from the sidebar to view its performance metrics.</p>
                </div>
              )}
            </div>

          </div>
        )}
      </main>
    </div>
  );
};
