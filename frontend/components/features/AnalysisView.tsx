
import React, { useState } from 'react';
import { ImageUploader } from './ImageUploader';
import { PreviewCanvas } from './PreviewCanvas';
import { PredictionsCard } from './PredictionsCard';
import { ControlsPanel } from './ControlsPanel';
import { api } from '../../services/api';
import { historyService } from '../../services/history';
import { useAuth } from '../../context/AuthContext';
import { MultiModelPrediction, ModelMetadata } from '../../types';
import { RefreshCw, AlertTriangle, Sparkles } from 'lucide-react';
import { Button } from '../ui/Button';

interface AnalysisViewProps {
  availableModels: ModelMetadata[];
}

export const AnalysisView: React.FC<AnalysisViewProps> = ({ availableModels }) => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [heatmapSrc, setHeatmapSrc] = useState<string | undefined>(undefined);
  
  // Multi-model results
  const [predictions, setPredictions] = useState<MultiModelPrediction[]>([]);
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Vis Controls
  const [alpha, setAlpha] = useState(0.6);
  const [viewMode, setViewMode] = useState<'overlay' | 'side-by-side' | 'original' | 'heatmap'>('overlay');

  const { user } = useAuth();

  const handleImageSelect = (file: File) => {
    setImageFile(file);
    const url = URL.createObjectURL(file);
    setImageSrc(url);
    setHeatmapSrc(undefined);
    setPredictions([]);
    setError(null);
    
    runEnsembleAnalysis(file);
  };

  const runEnsembleAnalysis = async (file: File) => {
    setIsProcessing(true);
    setError(null);
    
    try {
      // 1. Run predictions on ALL models concurrently
      const predictionPromises = availableModels.map(async (m) => {
        try {
          const res = await api.predict(file, m.id);
          return {
            modelName: m.name,
            modelId: m.id,
            results: res.preds
          };
        } catch (e) {
          console.error(`Failed to predict with ${m.id}`, e);
          return null;
        }
      });

      const results = (await Promise.all(predictionPromises)).filter(r => r !== null) as MultiModelPrediction[];
      setPredictions(results);

      // Save to history 
      if (results.length > 0 && user) {
        const mainRes = results[0]; // Use first result as key entry
        historyService.addEntry(user.id, file.name, "Consensus", "Ensemble Analysis", mainRes.results);
      }

      // 2. Generate Grad-CAM (Only using the model that supports it, usually Model 3)
      const cnnModel = availableModels.find(m => m.capabilities?.gradCam);
      
      if (cnnModel) {
        const hmUrl = await api.gradcam(file, cnnModel.id);
        setHeatmapSrc(hmUrl);
      }
      
    } catch (err) {
      setError("Analysis failed. Ensure backend is running.");
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="animate-fade-in">
      {!imageSrc ? (
         <div className="max-w-xl mx-auto mt-12">
            <div className="text-center mb-8">
               <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-4">
                  <Sparkles className="w-8 h-8" />
               </div>
               <h2 className="text-xl font-bold text-slate-900 dark:text-white">Explainable AI Analysis</h2>
               <p className="text-slate-500 mt-2">Upload an image. The system will analyze it using Model 1, Model 2, and Model 3, and generate visual explanations.</p>
            </div>
            <ImageUploader onImageSelected={handleImageSelect} />
         </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-8">
          {/* Left: Controls & Results */}
          <div className="lg:col-span-4 space-y-6 order-2 lg:order-1">
             <PredictionsCard predictions={predictions} isLoading={isProcessing} />
             
             <div className="bg-white dark:bg-surface rounded-xl border border-slate-200 dark:border-slate-700 p-4">
                <div className="flex justify-between items-center mb-4">
                   <h3 className="font-bold text-slate-900 dark:text-white">Image Input</h3>
                   <Button size="sm" variant="outline" onClick={() => { setImageSrc(null); setImageFile(null); }}>
                     <RefreshCw className="w-3 h-3 mr-1" /> Reset
                   </Button>
                </div>
                <img src={imageSrc} alt="Input" className="w-full h-32 object-cover rounded-lg opacity-80" />
             </div>

             <ControlsPanel 
               alpha={alpha}
               onAlphaChange={setAlpha}
               mode={viewMode}
               onModeChange={setViewMode}
             />
             
             {error && (
              <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-center text-red-600 dark:text-red-400 text-sm">
                <AlertTriangle className="w-4 h-4 mr-2" /> {error}
              </div>
            )}
          </div>

          {/* Right: Big Canvas */}
          <div className="lg:col-span-8 order-1 lg:order-2">
             <div className="bg-white dark:bg-surface rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-1 min-h-[600px] flex flex-col">
                <div className="p-3 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                   <span className="font-semibold text-slate-700 dark:text-slate-200">Visual Analysis</span>
                   <span className="text-xs text-slate-400 uppercase tracking-wider font-mono">
                      Mode: {viewMode.replace(/-/g, ' ')}
                   </span>
                </div>
                <div className="flex-grow flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-900/50">
                   {isProcessing && !heatmapSrc ? (
                      <div className="text-center">
                        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="text-slate-500">Analyzing across 3 Models...</p>
                      </div>
                   ) : (
                      <PreviewCanvas 
                        imageSrc={imageSrc} 
                        heatmapSrc={heatmapSrc} 
                        alpha={alpha} 
                        mode={viewMode}
                      />
                   )}
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};
