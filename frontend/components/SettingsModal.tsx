import React from 'react';
import { X, Shield, Monitor, Zap, Eye } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { Button } from './ui/Button';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const { settings, updateSettings } = useTheme();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-surface w-full max-w-md rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden m-4">
        <div className="flex justify-between items-center p-4 border-b border-slate-200 dark:border-slate-700">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Settings</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-700 dark:hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 space-y-6">
          
          {/* Appearance */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <Monitor className="w-3 h-3" /> Appearance
            </h3>
            <div className="flex items-center justify-between">
              <span className="text-slate-700 dark:text-slate-300">Enable Animations</span>
              <button 
                onClick={() => updateSettings({ enableAnimations: !settings.enableAnimations })}
                className={`w-11 h-6 flex items-center rounded-full transition-colors ${settings.enableAnimations ? 'bg-primary' : 'bg-slate-300 dark:bg-slate-600'}`}
              >
                <div className={`w-4 h-4 rounded-full bg-white transform transition-transform ${settings.enableAnimations ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
          </div>

          {/* Processing */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <Zap className="w-3 h-3" /> Processing
            </h3>
            <div className="space-y-2">
              <label className="text-sm text-slate-700 dark:text-slate-300 block">Default Top-K Results</label>
              <select 
                value={settings.defaultTopK}
                onChange={(e) => updateSettings({ defaultTopK: Number(e.target.value) })}
                className="w-full p-2 rounded-md bg-slate-100 dark:bg-slate-800 border-none text-slate-900 dark:text-white focus:ring-2 focus:ring-primary"
              >
                <option value={1}>Top 1</option>
                <option value={3}>Top 3</option>
                <option value={5}>Top 5</option>
                <option value={10}>Top 10</option>
              </select>
            </div>
          </div>

          {/* Developer */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <Eye className="w-3 h-3" /> Developer
            </h3>
            <div className="flex items-center justify-between">
              <span className="text-slate-700 dark:text-slate-300">Show Raw Logits</span>
              <button 
                onClick={() => updateSettings({ showRawLogits: !settings.showRawLogits })}
                className={`w-11 h-6 flex items-center rounded-full transition-colors ${settings.showRawLogits ? 'bg-primary' : 'bg-slate-300 dark:bg-slate-600'}`}
              >
                <div className={`w-4 h-4 rounded-full bg-white transform transition-transform ${settings.showRawLogits ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
          </div>
          
           {/* Privacy */}
           <div className="space-y-3">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <Shield className="w-3 h-3" /> Privacy
            </h3>
            <div className="flex items-center justify-between">
              <span className="text-slate-700 dark:text-slate-300">Private Mode (No Telemetry)</span>
              <button 
                onClick={() => updateSettings({ privacyMode: !settings.privacyMode })}
                className={`w-11 h-6 flex items-center rounded-full transition-colors ${settings.privacyMode ? 'bg-primary' : 'bg-slate-300 dark:bg-slate-600'}`}
              >
                <div className={`w-4 h-4 rounded-full bg-white transform transition-transform ${settings.privacyMode ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
          </div>

        </div>
        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700 text-right">
          <Button onClick={onClose}>Done</Button>
        </div>
      </div>
    </div>
  );
};