import { PlayerAction, Anomaly, Score } from '@/types';

export const calculateSingleActionScore = (
  action: PlayerAction,
  anomaly: Anomaly
): { speedPoints: number; accuracyPoints: number; normativityPoints: number } => {
  const maxSpeed = 30;
  const maxAccuracy = 50;
  const maxNormativity = 20;

  if (action.isTimeout) {
    return {
      speedPoints: 0,
      accuracyPoints: 0,
      normativityPoints: 0,
    };
  }

  const speedPoints = Math.max(
    0,
    maxSpeed * (1 - action.responseTime / anomaly.timeLimit)
  );

  const accuracyPoints = action.selectedTarget === anomaly.correctAction.primaryTarget
    ? maxAccuracy
    : 0;

  let normativityPoints = 0;
  if (anomaly.correctAction.requireReview) {
    if (action.addedReview && action.reviewType === anomaly.correctAction.reviewType) {
      normativityPoints = maxNormativity;
    } else if (action.addedReview && action.reviewType !== anomaly.correctAction.reviewType) {
      normativityPoints = maxNormativity * 0.5;
    }
  } else {
    if (!action.addedReview) {
      normativityPoints = maxNormativity;
    }
  }

  if (!action.detailsViewed) {
    normativityPoints = normativityPoints * 0.5;
  }

  return {
    speedPoints: Math.round(speedPoints * 10) / 10,
    accuracyPoints,
    normativityPoints: Math.round(normativityPoints * 10) / 10,
  };
};

export const calculateTotalScore = (
  actions: PlayerAction[],
  anomalies: Anomaly[]
): Score => {
  let totalSpeed = 0;
  let totalAccuracy = 0;
  let totalNormativity = 0;
  let correctCount = 0;

  actions.forEach((action) => {
    const anomaly = anomalies.find((a) => a.id === action.anomalyId);
    if (anomaly) {
      const scores = calculateSingleActionScore(action, anomaly);
      totalSpeed += scores.speedPoints;
      totalAccuracy += scores.accuracyPoints;
      totalNormativity += scores.normativityPoints;
      if (action.isCorrect) {
        correctCount++;
      }
    }
  });

  const count = anomalies.length;
  const speedScore = Math.round((totalSpeed / count) * 10) / 10;
  const accuracyScore = Math.round((totalAccuracy / count) * 10) / 10;
  const normativityScore = Math.round((totalNormativity / count) * 10) / 10;

  return {
    totalScore: Math.round((speedScore + accuracyScore + normativityScore) * 10) / 10,
    speedScore,
    accuracyScore,
    normativityScore,
    correctCount,
    totalCount: count,
    actions,
  };
};

export const checkActionCorrectness = (
  selectedTarget: string,
  addedReview: boolean,
  reviewType: string | undefined,
  anomaly: Anomaly
): boolean => {
  const targetCorrect = selectedTarget === anomaly.correctAction.primaryTarget;
  const reviewCorrect = anomaly.correctAction.requireReview
    ? addedReview && reviewType === anomaly.correctAction.reviewType
    : !addedReview;
  return targetCorrect && reviewCorrect;
};

export const getScoreRating = (score: number): { label: string; color: string } => {
  if (score >= 90) return { label: '优秀', color: 'text-green-500' };
  if (score >= 75) return { label: '良好', color: 'text-blue-500' };
  if (score >= 60) return { label: '及格', color: 'text-yellow-500' };
  return { label: '需加强', color: 'text-red-500' };
};
