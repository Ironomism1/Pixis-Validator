
import React, { createContext, useContext, useEffect, useState } from 'react';
import { ModelMetadata } from '../types';
import { api } from '../services/api';

interface ModelContextType {
  models: ModelMetadata[];
  isLoading: boolean;
  refreshModels: () => Promise<void>;
}

const ModelContext = createContext<ModelContextType | undefined>(undefined);

export const ModelProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [models, setModels] = useState<ModelMetadata[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refreshModels = async () => {
    setIsLoading(true);
    try {
      const allModels = await api.listModels();
      // Filter for production models by default
      const prodModels = allModels.filter(m => m.production);
      setModels(prodModels);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshModels();
  }, []);

  return (
    <ModelContext.Provider value={{ models, isLoading, refreshModels }}>
      {children}
    </ModelContext.Provider>
  );
};

export const useModel = () => {
  const context = useContext(ModelContext);
  if (!context) throw new Error("useModel must be used within ModelProvider");
  return context;
};
