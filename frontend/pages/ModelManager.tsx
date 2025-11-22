import React from 'react';
import { useModel } from '../context/ModelContext';
import { Box, CheckCircle, Calendar, FileCode } from 'lucide-react';

export const ModelManager: React.FC = () => {
  const { models, isLoading } = useModel();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Model Registry</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2">
          Available production models loaded from the backend manifest.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2].map(i => (
            <div key={i} className="h-32 bg-white dark:bg-surface rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid gap-6">
          {models.map((model) => (
            <div 
              key={model.id} 
              className="bg-white dark:bg-surface rounded-xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm hover:border-primary transition-colors group"
            >
              <div className="flex justify-between items-start">
                <div className="flex items-start space-x-4">
                  <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-lg group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                    <Box className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      {model.name}
                      {model.production && (
                        <span className="px-2 py-0.5 rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-xs font-medium border border-green-200 dark:border-green-800">
                          Production
                        </span>
                      )}
                    </h3>
                    <p className="text-slate-500 text-sm mt-1 font-mono">{model.id}</p>
                    
                    <div className="flex gap-4 mt-4 text-sm text-slate-600 dark:text-slate-400">
                      <div className="flex items-center gap-1">
                        <FileCode className="w-4 h-4" />
                        <span className="uppercase">{model.format}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="font-mono">[{model.input_size.join('x')}]</span>
                      </div>
                      {model.created_at && (
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          <span>{new Date(model.created_at).toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-col gap-2">
                   {/* Actions like Download could go here */}
                   <div className="text-right text-xs text-slate-400">
                     Filename: {model.filename}
                   </div>
                </div>
              </div>

              {model.labels && (
                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <p className="text-xs font-semibold text-slate-500 mb-2 uppercase">Classes</p>
                  <div className="flex flex-wrap gap-2">
                    {model.labels.map(label => (
                      <span key={label} className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 text-xs text-slate-600 dark:text-slate-300">
                        {label}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};