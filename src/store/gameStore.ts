import { create } from 'zustand';
import {
  Case,
  Anomaly,
  PlayerAction,
  DispatchTarget,
  ReviewType,
  GameStatus,
  Score,
} from '@/types';
import { getAnomaliesByCaseId } from '@/data/anomalies';
import { checkActionCorrectness, calculateTotalScore } from '@/utils/scoring';

interface AnomalyWithTime extends Anomaly {
  receivedAt: number;
}

interface GameStore {
  currentCase: Case | null;
  anomalies: Anomaly[];
  activeAnomalies: AnomalyWithTime[];
  processedAnomalies: string[];
  playerActions: PlayerAction[];
  startTime: number;
  elapsedTime: number;
  status: GameStatus;
  selectedAnomaly: Anomaly | null;
  currentScore: Score | null;
  anomalyTimers: Record<string, number>;
  feedbackState: {
    anomalyId: string;
    isCorrect: boolean;
    show: boolean;
  } | null;

  startGame: (caseData: Case) => void;
  addAnomalyToActive: (anomaly: Anomaly) => void;
  selectAnomaly: (anomaly: Anomaly | null) => void;
  updateAnomalyTimer: (anomalyId: string, timeRemaining: number) => void;
  processAnomaly: (
    anomalyId: string,
    selectedTarget: DispatchTarget,
    addedReview: boolean,
    reviewType?: ReviewType,
    detailsViewed?: boolean
  ) => void;
  setFeedback: (anomalyId: string, isCorrect: boolean) => void;
  clearFeedback: () => void;
  removeAnomalyFromActive: (anomalyId: string) => void;
  setElapsedTime: (time: number) => void;
  finishGame: () => void;
  resetGame: () => void;
  getTotalScore: () => Score | null;
}

export const useGameStore = create<GameStore>((set, get) => ({
  currentCase: null,
  anomalies: [],
  activeAnomalies: [],
  processedAnomalies: [],
  playerActions: [],
  startTime: 0,
  elapsedTime: 0,
  status: 'idle',
  selectedAnomaly: null,
  currentScore: null,
  anomalyTimers: {},
  feedbackState: null,

  startGame: (caseData: Case) => {
    const anomalies = getAnomaliesByCaseId(caseData.id);
    set({
      currentCase: caseData,
      anomalies,
      activeAnomalies: [],
      processedAnomalies: [],
      playerActions: [],
      startTime: Date.now(),
      elapsedTime: 0,
      status: 'playing',
      selectedAnomaly: null,
      currentScore: null,
      anomalyTimers: {},
      feedbackState: null,
    });
  },

  addAnomalyToActive: (anomaly) => {
    const state = get();
    const exists = state.activeAnomalies.some((a) => a.id === anomaly.id);
    if (!exists) {
      set((state) => ({
        activeAnomalies: [
          ...state.activeAnomalies,
          { ...anomaly, receivedAt: Date.now() },
        ],
        anomalyTimers: {
          ...state.anomalyTimers,
          [anomaly.id]: anomaly.timeLimit,
        },
      }));
    }
  },

  selectAnomaly: (anomaly) => {
    set({ selectedAnomaly: anomaly });
  },

  updateAnomalyTimer: (anomalyId, timeRemaining) => {
    set((state) => ({
      anomalyTimers: {
        ...state.anomalyTimers,
        [anomalyId]: timeRemaining,
      },
    }));
  },

  processAnomaly: (
    anomalyId,
    selectedTarget,
    addedReview,
    reviewType,
    detailsViewed = false
  ) => {
    const state = get();
    const anomaly = state.anomalies.find((a) => a.id === anomalyId);
    if (!anomaly) return;

    const activeAnomaly = state.activeAnomalies.find((a) => a.id === anomalyId);
    const responseTime = activeAnomaly
      ? (Date.now() - activeAnomaly.receivedAt) / 1000
      : 0;

    const isCorrect = checkActionCorrectness(
      selectedTarget,
      addedReview,
      reviewType,
      anomaly
    );

    const action: PlayerAction = {
      anomalyId,
      selectedTarget,
      addedReview,
      reviewType,
      responseTime: Math.min(responseTime, anomaly.timeLimit),
      isCorrect,
      timestamp: Date.now(),
      detailsViewed,
    };

    set((state) => ({
      playerActions: [...state.playerActions, action],
      processedAnomalies: [...state.processedAnomalies, anomalyId],
    }));

    get().setFeedback(anomalyId, isCorrect);
  },

  setFeedback: (anomalyId, isCorrect) => {
    set({
      feedbackState: {
        anomalyId,
        isCorrect,
        show: true,
      },
    });
  },

  clearFeedback: () => {
    set((state) => ({
      feedbackState: state.feedbackState
        ? { ...state.feedbackState, show: false }
        : null,
    }));
    const state = get();
    if (state.feedbackState) {
      get().removeAnomalyFromActive(state.feedbackState.anomalyId);
    }
  },

  removeAnomalyFromActive: (anomalyId) => {
    set((state) => ({
      activeAnomalies: state.activeAnomalies.filter((a) => a.id !== anomalyId),
      selectedAnomaly:
        state.selectedAnomaly?.id === anomalyId ? null : state.selectedAnomaly,
    }));

    setTimeout(() => {
      const state = get();
      if (
        state.status === 'playing' &&
        state.processedAnomalies.length === state.anomalies.length &&
        state.activeAnomalies.length === 0
      ) {
        get().finishGame();
      }
    }, 100);
  },

  setElapsedTime: (time) => {
    set({ elapsedTime: time });
  },

  finishGame: () => {
    const state = get();
    const score = calculateTotalScore(state.playerActions, state.anomalies);
    set({
      status: 'finished',
      currentScore: score,
    });
  },

  resetGame: () => {
    set({
      currentCase: null,
      anomalies: [],
      activeAnomalies: [],
      processedAnomalies: [],
      playerActions: [],
      startTime: 0,
      elapsedTime: 0,
      status: 'idle',
      selectedAnomaly: null,
      currentScore: null,
      anomalyTimers: {},
      feedbackState: null,
    });
  },

  getTotalScore: () => {
    const state = get();
    if (state.playerActions.length === 0) return null;
    return calculateTotalScore(state.playerActions, state.anomalies);
  },
}));
