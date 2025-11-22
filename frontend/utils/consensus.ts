
import { MultiModelPrediction, ConsensusResult } from '../types';

export const calculateConsensus = (predictions: MultiModelPrediction[]): ConsensusResult | null => {
  if (!predictions.length) return null;

  const votes: Record<string, number> = {};
  const confidenceSum: Record<string, number> = {};

  predictions.forEach(p => {
    if (!p.results.length) return;
    const top = p.results.sort((a, b) => b.score - a.score)[0];
    
    votes[top.label] = (votes[top.label] || 0) + 1;
    confidenceSum[top.label] = (confidenceSum[top.label] || 0) + top.score;
  });

  // Find winner
  let winnerLabel = '';
  let maxVotes = -1;

  Object.entries(votes).forEach(([label, count]) => {
    if (count > maxVotes) {
      maxVotes = count;
      winnerLabel = label;
    }
  });

  if (!winnerLabel) return null;

  return {
    label: winnerLabel,
    confidence: confidenceSum[winnerLabel] / maxVotes,
    agreementScore: maxVotes,
    totalModels: predictions.length,
    details: predictions
  };
};
