
import React, { useState } from 'react';
import { useModel } from '../context/ModelContext';
import { AnalysisView } from '../components/features/AnalysisView';
import { CompareView } from '../components/features/CompareView';
import { HistoryList } from '../components/features/HistoryList';
import { Microscope, SplitSquareHorizontal, Database } from 'lucide-react';

export const Explorer: React.FC = () => {
  const { models, isLoading: modelsLoading } = useModel();
  const [activeTab, setActiveTab] = useState<'analyze' | 'compare'>('analyze');

  if (modelsLoading) {
    return <div className="h-[80vh] flex items-center justify-center text-primary animate-pulse">Loading models...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header & Tab Navigation */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
          {activeTab === 'analyze' ? <Microscope className="w-8 h-8 text-primary" /> : <SplitSquareHorizontal className="w-8 h-8 text-primary" />}
          {activeTab === 'analyze' ? 'Multi-Model Analysis' : 'Comparative Analysis'}
        </h1>

        <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-xl flex space-x-1">
          <button
            onClick={() => setActiveTab('analyze')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
              activeTab === 'analyze'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            <Microscope className="w-4 h-4" />
            Analysis & Grad-CAM
          </button>
          <button
            onClick={() => setActiveTab('compare')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
              activeTab === 'compare'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            <SplitSquareHorizontal className="w-4 h-4" />
            Compare Images
          </button>
        </div>
      </div>

      {/* Main Content View */}
      <div className="mb-12">
        {activeTab === 'analyze' ? (
          <AnalysisView availableModels={models} />
        ) : (
          <CompareView />
        )}
      </div>

      {/* History Section */}
      <div className="mt-16 border-t border-slate-200 dark:border-slate-800 pt-12">
        <div className="flex items-center gap-2 mb-6">
           <Database className="w-5 h-5 text-slate-400" />
           <h2 className="text-lg font-bold text-slate-900 dark:text-white">Prediction History</h2>
        </div>
        <HistoryList />
      </div>
    </div>
  );
};
