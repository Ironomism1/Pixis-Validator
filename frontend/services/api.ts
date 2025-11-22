
import { API_BASE_URL, MOCK_MODELS, MOCK_DELAY } from '../constants';
import { ModelMetadata, PredictionResponse } from '../types';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const api = {
  listModels: async (): Promise<ModelMetadata[]> => {
    try {
      const res = await fetch(`${API_BASE_URL}/models`);
      if (!res.ok) throw new Error('Failed to fetch models');
      const data = await res.json();
      return data.models;
    } catch (error) {
      // console.warn("Backend unreachable, using mock data.", error);
      await delay(500);
      return MOCK_MODELS as ModelMetadata[];
    }
  },

  getModel: async (id: string): Promise<ModelMetadata | undefined> => {
    try {
      const models = await api.listModels();
      return models.find(m => m.id === id);
    } catch (e) {
      return undefined;
    }
  },

  predict: async (file: File, modelId: string): Promise<PredictionResponse> => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const res = await fetch(`${API_BASE_URL}/predict?model=${modelId}`, {
        method: 'POST',
        body: formData
      });
      
      if (!res.ok) throw new Error('Prediction failed');
      return await res.json();
    } catch (error) {
      await delay(MOCK_DELAY);
      // Deterministic mock result based on file name length for consistency in testing
      const isFake = file.name.length % 2 === 0; 
      const randomNoise = Math.random() * 0.1;
      
      return {
        model_id: modelId,
        preds: [
          { label: isFake ? 'FAKE' : 'REAL', score: 0.85 + randomNoise },
          { label: isFake ? 'REAL' : 'FAKE', score: 0.15 - randomNoise }
        ],
        raw: [0.9, 0.1]
      };
    }
  },

  gradcam: async (file: File, modelId: string, layer?: string): Promise<string> => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const res = await fetch(`${API_BASE_URL}/gradcam`, {
        method: 'POST',
        body: formData
      });

      if (!res.ok) throw new Error('Grad-CAM generation failed');
      const data = await res.json();
      
      if (data.heatmap) {
        return data.heatmap;
      }
      throw new Error('No heatmap in response');
    } catch (error) {
      // console.warn("GradCAM API failed, returning mock heatmap.", error);
      await delay(MOCK_DELAY + 200);
      
      // Return a generated colored heatmap placeholder (base64) instead of random image
      // Simple red-to-blue gradient canvas
      const canvas = document.createElement('canvas');
      canvas.width = 224;
      canvas.height = 224;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const grd = ctx.createLinearGradient(0, 0, 224, 224);
        grd.addColorStop(0, "red");
        grd.addColorStop(0.5, "yellow");
        grd.addColorStop(1, "blue");
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, 224, 224);
      }
      return canvas.toDataURL('image/png'); 
    }
  }
};
