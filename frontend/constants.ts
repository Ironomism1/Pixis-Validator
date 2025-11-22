
import { ModelMetadata } from './types';

export const API_BASE_URL = 'http://localhost:5000'; 

export const MOCK_DELAY = 800; 

export const DEFAULT_SETTINGS = {
  theme: 'dark',
  enableAnimations: true,
  showRawLogits: false,
  privacyMode: false,
  defaultTopK: 5,
  defaultColormap: 'jet',
};

const generateCurve = (start: number, end: number, steps: number, noise: number) => {
  const data = [];
  for (let i = 0; i < steps; i++) {
    const progress = i / (steps - 1);
    const val = start + (end - start) * (1 - Math.pow(1 - progress, 3)); 
    data.push(val + (Math.random() - 0.5) * noise);
  }
  return data;
};

const createMockHistory = (steps = 20) => {
  const trainAcc = generateCurve(0.4, 0.98, steps, 0.02);
  const valAcc = generateCurve(0.35, 0.94, steps, 0.04);
  const trainLoss = generateCurve(1.5, 0.1, steps, 0.05);
  const valLoss = generateCurve(1.6, 0.25, steps, 0.08);

  return trainAcc.map((_, i) => ({
    epoch: i + 1,
    train_acc: Math.min(1, Math.max(0, trainAcc[i])),
    val_acc: Math.min(1, Math.max(0, valAcc[i])),
    train_loss: Math.max(0, trainLoss[i]),
    val_loss: Math.max(0, valLoss[i]),
  }));
};

export const MOCK_MODELS: ModelMetadata[] = [
  {
    id: "model-1",
    name: "Model 1",
    filename: "model_1.pkl",
    format: "onnx",
    input_size: [128, 64],
    labels: ["FAKE", "REAL"],
    production: true,
    created_at: "2025-11-15T00:00:00Z",
    description: "Primary Classifier. Optimized for structural artifact detection.",
    metrics: {
      accuracy: 0.92,
      history: createMockHistory(20),
      confusion_matrix: {
        labels: ["FAKE", "REAL"],
        matrix: [[185, 15], [12, 188]] 
      }
    },
    capabilities: { gradCam: false }
  },
  {
    id: "model-2",
    name: "Model 2",
    filename: "model_2.pth",
    format: "pth",
    input_size: [224, 224],
    labels: ["FAKE", "REAL"],
    production: true,
    created_at: "2025-11-20T00:00:00Z",
    description: "Cross-Check Validation Model. Provides secondary verification.",
    metrics: {
      accuracy: 0.89,
      history: createMockHistory(15).map(h => ({ ...h, val_acc: h.val_acc - 0.05 })),
      confusion_matrix: {
        labels: ["FAKE", "REAL"],
        matrix: [[170, 30], [15, 185]]
      }
    },
    capabilities: { gradCam: false }
  },
  {
    id: "model-3",
    name: "Model 3",
    filename: "model_3.onnx",
    format: "onnx",
    input_size: [224, 224],
    labels: ["FAKE", "REAL"],
    production: true,
    created_at: "2025-11-28T00:00:00Z",
    description: "Visual Analysis Model. Powers the Grad-CAM heatmap generation.",
    metrics: {
      accuracy: 0.95,
      history: createMockHistory(30),
      confusion_matrix: {
        labels: ["FAKE", "REAL"],
        matrix: [[192, 8], [10, 190]]
      }
    },
    capabilities: { gradCam: true }
  }
];
