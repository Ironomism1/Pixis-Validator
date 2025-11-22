
import React, { useState } from 'react';
import { ImageUploader } from './ImageUploader';
import { api } from '../../services/api';
import { MultiModelPrediction } from '../../types';
import { useModel } from '../../context/ModelContext';
import { historyService } from '../../services/history';
import { useAuth } from '../../context/AuthContext';
import { AlertTriangle, BarChart2 } from 'lucide-react';
import { calculateConsensus } from '../../utils/consensus';

interface SingleAnalysisState {
  file: File | null;
  src: string | null;
  predictions: MultiModelPrediction[];
  loading: boolean;
}

export const CompareView: React.FC = () => {
  const { models } = useModel();
  const { user } = useAuth();
  const [left, setLeft] = useState<SingleAnalysisState>({ file: null, src: null, predictions: [], loading: false });
  const [right, setRight] = useState<SingleAnalysisState>({ file: null, src: null, predictions: [], loading: false });

  const analyze = async (file: File, side: 'left' | 'right') => {
    const setter = side === 'left' ? setLeft : setRight;
    
    setter({ 
      file, 
      src: URL.createObjectURL(file), 
      predictions: [], 
      loading: true 
    });

    try {
      // Run on all models
      const predictionPromises = models.map(async (m) => {
        try {
          const res = await api.predict(file, m.id);
          return {
            modelName: m.name,
            modelId: m.id,
            results: res.preds
          };
        } catch (e) {
          console.error(e);
          return null;
        }
      });

      const results = (await Promise.all(predictionPromises)).filter(r => r !== null) as MultiModelPrediction[];
      
      setter(prev => ({ ...prev, predictions: results, loading: false }));
      
      // Save basic history if user is logged in
      if (user) {
        historyService.addEntry(user.id, file.name, "ensemble", "Comparison", results[0]?.results || []);
      }

    } catch (e) {
      console.error(e);
      setter(prev => ({ ...prev, loading: false }));
    }
  };

  const renderCard = (side: 'left' | 'right', state: SingleAnalysisState) => {
    const consensus = calculateConsensus(state.predictions);

    return (
      <div className="bg-white dark:bg-surface rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col h-full shadow-sm">
        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
          <h3 className="font-bold text-slate-700 dark:text-slate-300 uppercase text-sm tracking-wider">
            {side === 'left' ? 'Image A' : 'Image B'}
          </h3>
          {state.loading && <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />}
        </div>
        
        <div className="p-4 flex-grow flex flex-col gap-4">
          {!state.src ? (
            <ImageUploader 
              onImageSelected={(f) => analyze(f, side)} 
              className="h-48"
            />
          ) : (
            <>
              <div className="relative group rounded-lg overflow-hidden bg-black/5 dark:bg-black/20 aspect-video flex items-center justify-center">
                <img src={state.src} alt="preview" className="max-w-full max-h-full object-contain" />
                <button 
                  onClick={() => {
                    const setter = side === 'left' ? setLeft : setRight;
                    setter({ file: null, src: null, predictions: [], loading: false });
                  }}
                  className="absolute top-2 right-2 bg-black/50 hover:bg-black/70 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
              </div>
              
              {consensus && (
                <div className={`p-3 rounded-lg text-center border ${consensus.label === 'FAKE' ? 'bg-red-50 dark:bg-red-900/20 border-red-200 text-red-700 dark:text-red-400' : 'bg-green-50 dark:bg-green-900/20 border-green-200 text-green-700 dark:text-green-400'}`}>
                   <div className="text-xs font-semibold uppercase opacity-75">Common Result</div>
                   <div className="text-xl font-black">{consensus.label}</div>
                   <div className="text-xs mt-1">{consensus.agreementScore}/{consensus.totalModels} Models Agree</div>
                </div>
              )}

              {/* Model Results Mini-List */}
              <div className="space-y-2 mt-2">
                 {state.predictions.map(p => {
                   const top = p.results.sort((a,b) => b.score - a.score)[0];
                   return (
                      <div key={p.modelId} className="flex justify-between text-sm border-b border-slate-100 dark:border-slate-700 pb-1 last:border-0">
                         <span className="text-slate-500">{p.modelName}</span>
                         <span className={top.label === 'FAKE' ? 'text-red-500 font-bold' : 'text-green-500 font-bold'}>
                           {top.label}
                         </span>
                      </div>
                   );
                 })}
              </div>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="animate-fade-in">
      <div className="grid md:grid-cols-2 gap-8 mb-8 relative">
        {renderCard('left', left)}
        
        {/* VS Badge */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 hidden md:flex w-12 h-12 bg-white dark:bg-slate-800 rounded-full items-center justify-center shadow-lg border border-slate-200 dark:border-slate-600 font-black text-slate-300">
          VS
        </div>

        {renderCard('right', right)}
      </div>

      {/* Comparative Matrix Table */}
      {left.predictions.length > 0 && right.predictions.length > 0 && (
        <div className="bg-white dark:bg-surface border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-sm">
          <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700 flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-primary" />
            <h4 className="font-bold text-slate-900 dark:text-white">Detailed Model Comparison Matrix</h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="p-3 text-left">Model</th>
                  <th className="p-3 text-center">Image A Result</th>
                  <th className="p-3 text-center">Image B Result</th>
                  <th className="p-3 text-right">Divergence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                 {left.predictions.map((l, idx) => {
                   const r = right.predictions[idx];
                   if (!r) return null;
                   
                   const topL = l.results.sort((a,b) => b.score - a.score)[0];
                   const topR = r.results.sort((a,b) => b.score - a.score)[0];
                   
                   const isDivergent = topL.label !== topR.label;
                   
                   return (
                     <tr key={l.modelId} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                       <td className="p-3 font-medium text-slate-900 dark:text-white">
                         {l.modelName}
                       </td>
                       <td className="p-3 text-center">
                         <span className={`px-2 py-1 rounded text-xs font-bold ${topL.label === 'FAKE' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                           {topL.label}
                         </span>
                         <div className="text-xs text-slate-400 mt-1">{(topL.score * 100).toFixed(1)}%</div>
                       </td>
                       <td className="p-3 text-center">
                          <span className={`px-2 py-1 rounded text-xs font-bold ${topR.label === 'FAKE' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                           {topR.label}
                         </span>
                         <div className="text-xs text-slate-400 mt-1">{(topR.score * 100).toFixed(1)}%</div>
                       </td>
                       <td className="p-3 text-right">
                         {isDivergent ? (
                           <span className="text-orange-500 font-bold flex items-center justify-end gap-1">
                             <AlertTriangle className="w-4 h-4" /> Diff
                           </span>
                         ) : (
                           <span className="text-slate-400">Match</span>
                         )}
                       </td>
                     </tr>
                   );
                 })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
