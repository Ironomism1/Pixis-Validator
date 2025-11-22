
export interface User {
  id: string;
  name: string;
  email: string;
}

export interface ModelMetadata {
  id: string;
  name: string;
  filename: string;
  format: 'onnx' | 'pth' | 'torchscript';
  input_size: [number, number];
  labels?: string[];
  production: boolean;
  opset?: number;
  created_at?: string;
  description?: string;
  metrics?: ModelMetrics;
  capabilities?: {
    gradCam: boolean;
  };
}

export interface TrainingStep {
  epoch: number;
  train_acc: number;
  val_acc: number;
  train_loss: number;
  val_loss: number;
}

export interface ConfusionMatrixData {
  labels: string[];
  matrix: number[][]; // rows: actual, cols: predicted
}

export interface ModelMetrics {
  accuracy: number;
  history: TrainingStep[];
  confusion_matrix: ConfusionMatrixData;
}

export interface ModelManifest {
  models: ModelMetadata[];
}

export interface PredictionResult {
  label: string;
  score: number;
}

export interface PredictionResponse {
  model_id: string;
  preds: PredictionResult[];
  raw?: number[];
}

export interface MultiModelPrediction {
  modelName: string;
  modelId: string;
  results: PredictionResult[];
}

export interface ConsensusResult {
  label: string;
  confidence: number; // Average confidence of the winning label
  agreementScore: number; // e.g., 3/3 or 2/3
  totalModels: number;
  details: MultiModelPrediction[];
}

export interface GradCamResponse {
  heatmap?: number[][]; 
  format: 'blob' | 'array';
}

export interface AppSettings {
  theme: 'light' | 'dark';
  enableAnimations: boolean;
  showRawLogits: boolean;
  privacyMode: boolean; 
  defaultTopK: number;
  defaultColormap: string;
}

export interface PredictionRecord {
  id: string;
  userId: string; // Linked to user
  timestamp: number;
  imageName: string;
  modelId: string;
  modelName: string;
  prediction: string;
  confidence: number;
  thumbnail?: string; 
}
