
import React from 'react';
import { MultiModelPrediction } from '../../types';
import { calculateConsensus } from '../../utils/consensus';
import { CheckCircle, AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';

interface PredictionsCardProps {
  predictions: MultiModelPrediction[];
  isLoading: boolean;
}

export const PredictionsCard: React.FC<PredictionsCardProps> = ({ predictions, isLoading }) => {
  const [showDetails, setShowDetails] = React.useState(false);
  
  if (isLoading) {
    return (
      <div className="p-6 bg-white dark:bg-surface rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 space-y-4 animate-pulse">
        <div className="h-8 w-48 bg-slate-200 dark:bg-slate-700 rounded mb-4"></div>
        <div className="h-24 bg-slate-100 dark:bg-slate-800 rounded-lg"></div>
      </div>
    );
  }

  if (predictions.length === 0) return null;

  const consensus = calculateConsensus(predictions);
  if (!consensus) return null;

  const isFake = consensus.label === 'FAKE';
  const ConsensusIcon = isFake ? AlertTriangle : CheckCircle;
  const consensusColor = isFake ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400';
  const consensusBg = isFake ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800' : 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800';

  return (
    <div className="space-y-4 animate-fade-in">
      
      {/* Consensus Card (Most Common Result) */}
      <div className={`p-6 rounded-xl border shadow-sm ${consensusBg} text-center`}>
        <div className="flex items-center justify-center gap-2 mb-2 opacity-80">
           <ConsensusIcon className={`w-6 h-6 ${consensusColor}`} />
           <span className={`font-bold tracking-widest uppercase text-sm ${consensusColor}`}>
             Final Consensus
           </span>
        </div>
        
        <div className={`text-4xl font-black ${consensusColor} mb-2`}>
          {consensus.label}
        </div>
        
        <p className="text-slate-600 dark:text-slate-300 font-medium">
           {consensus.agreementScore} out of {consensus.totalModels} models agree
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
           Avg Confidence: {(consensus.confidence * 100).toFixed(1)}%
        </p>
      </div>

      {/* Details Toggle */}
      <div className="bg-white dark:bg-surface rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        <button 
          onClick={() => setShowDetails(!showDetails)}
          className="w-full p-4 flex justify-between items-center hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          <span className="font-semibold text-slate-700 dark:text-slate-300">Individual Model Breakdown</span>
          {showDetails ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
        </button>
        
        {showDetails && (
          <div className="p-4 pt-0 space-y-3 border-t border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/30">
            {predictions.map((modelData) => {
              const topPrediction = modelData.results.sort((a, b) => b.score - a.score)[0];
              const mFake = topPrediction.label === 'FAKE';
              const colorClass = mFake ? 'bg-red-500' : 'bg-green-500';
              
              return (
                <div key={modelData.modelId} className="p-3 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-slate-600 dark:text-slate-300">{modelData.modelName}</span>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded text-white ${colorClass}`}>
                      {topPrediction.label}
                    </span>
                  </div>
                  
                  <div className="relative h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div 
                      className={`absolute top-0 left-0 h-full ${colorClass}`}
                      style={{ width: `${topPrediction.score * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
