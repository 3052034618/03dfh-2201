import { create } from 'zustand';
import {
  Case,
  Anomaly,
  PlayerAction,
  DispatchTarget,
  ReviewType,
  GameStatus,
  Score,
  TimelineEvent,
  EventType,
  TrainingMode,
  TraineeResult,
  AnomalyCategory,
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
  timeoutAnomalies: string[];
  playerActions: PlayerAction[];
  timelineEvents: TimelineEvent[];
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
  trainingMode: TrainingMode;
  traineeName: string;
  teamName: string;
  traineeResults: TraineeResult[];

  startGame: (caseData: Case, mode?: TrainingMode, traineeName?: string, teamName?: string) => void;
  addAnomalyToActive: (anomaly: Anomaly) => void;
  selectAnomaly: (anomaly: Anomaly | null) => void;
  updateAnomalyTimer: (anomalyId: string, timeRemaining: number) => void;
  recordTimelineEvent: (type: EventType, anomalyId: string, details?: Record<string, unknown>) => void;
  processTimeout: (anomalyId: string) => void;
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
  getCurrentTraineeResult: () => TraineeResult | null;
  addTraineeResult: (result: TraineeResult) => void;
  clearTraineeResults: () => void;
}

const generateId = () => Math.random().toString(36).substring(2, 11);

export const useGameStore = create<GameStore>((set, get) => ({
  currentCase: null,
  anomalies: [],
  activeAnomalies: [],
  processedAnomalies: [],
  timeoutAnomalies: [],
  playerActions: [],
  timelineEvents: [],
  startTime: 0,
  elapsedTime: 0,
  status: 'idle',
  selectedAnomaly: null,
  currentScore: null,
  anomalyTimers: {},
  feedbackState: null,
  trainingMode: 'solo',
  traineeName: '',
  teamName: '',
  traineeResults: [],

  startGame: (caseData, mode = 'solo', traineeName = '', teamName = '') => {
    const anomalies = getAnomaliesByCaseId(caseData.id);
    set({
      currentCase: caseData,
      anomalies,
      activeAnomalies: [],
      processedAnomalies: [],
      timeoutAnomalies: [],
      playerActions: [],
      timelineEvents: [],
      startTime: Date.now(),
      elapsedTime: 0,
      status: 'playing',
      selectedAnomaly: null,
      currentScore: null,
      anomalyTimers: {},
      feedbackState: null,
      trainingMode: mode,
      traineeName,
      teamName,
    });
  },

  addAnomalyToActive: (anomaly) => {
    const state = get();
    const exists = state.activeAnomalies.some((a) => a.id === anomaly.id);
    const alreadyProcessed = state.processedAnomalies.includes(anomaly.id);
    const alreadyTimedOut = state.timeoutAnomalies.includes(anomaly.id);
    
    if (!exists && !alreadyProcessed && !alreadyTimedOut) {
      const receivedAt = Date.now();
      set((state) => ({
        activeAnomalies: [
          ...state.activeAnomalies,
          { ...anomaly, receivedAt },
        ],
        anomalyTimers: {
          ...state.anomalyTimers,
          [anomaly.id]: anomaly.timeLimit,
        },
      }));
      
      get().recordTimelineEvent('anomaly_received', anomaly.id, {
        urgency: anomaly.urgency,
        timeLimit: anomaly.timeLimit,
      });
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

  recordTimelineEvent: (type, anomalyId, details) => {
    const state = get();
    const anomaly = state.anomalies.find((a) => a.id === anomalyId);
    if (!anomaly) return;

    const event: TimelineEvent = {
      id: generateId(),
      type,
      anomalyId,
      anomalyTitle: anomaly.title,
      timestamp: Date.now(),
      relativeTime: (Date.now() - state.startTime) / 1000,
      description: '',
      details,
    };

    switch (type) {
      case 'anomaly_received':
        event.description = `收到异常: ${anomaly.title}`;
        break;
      case 'details_viewed':
        event.description = `查看详情: ${anomaly.title}`;
        break;
      case 'dispatch_selected':
        event.description = `选择派单对象: ${details?.target as string}`;
        break;
      case 'review_added':
        event.description = `追加${details?.reviewType as string}复核`;
        break;
      case 'action_submitted':
        event.description = `提交决策: ${details?.target as string}`;
        break;
      case 'timeout':
        event.description = `超时未处理: ${anomaly.title}`;
        break;
      case 'game_finished':
        event.description = '演练结束';
        break;
    }

    set((state) => ({
      timelineEvents: [...state.timelineEvents, event],
    }));
  },

  processTimeout: (anomalyId) => {
    const state = get();
    const alreadyProcessed = state.processedAnomalies.includes(anomalyId);
    const alreadyTimedOut = state.timeoutAnomalies.includes(anomalyId);
    
    if (alreadyProcessed || alreadyTimedOut) return;

    const anomaly = state.anomalies.find((a) => a.id === anomalyId);
    if (!anomaly) return;

    const action: PlayerAction = {
      anomalyId,
      selectedTarget: 'none',
      addedReview: false,
      reviewType: undefined,
      responseTime: anomaly.timeLimit,
      isCorrect: false,
      timestamp: Date.now(),
      detailsViewed: false,
      isTimeout: true,
    };

    set((state) => ({
      playerActions: [...state.playerActions, action],
      processedAnomalies: [...state.processedAnomalies, anomalyId],
      timeoutAnomalies: [...state.timeoutAnomalies, anomalyId],
    }));

    get().recordTimelineEvent('timeout', anomalyId, {
      timeLimit: anomaly.timeLimit,
    });

    get().removeAnomalyFromActive(anomalyId);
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

    if (state.processedAnomalies.includes(anomalyId)) return;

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
      isTimeout: false,
    };

    get().recordTimelineEvent('action_submitted', anomalyId, {
      target: selectedTarget,
      addedReview,
      reviewType,
      isCorrect,
    });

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
    const state = get();
    const anomalyId = state.feedbackState?.anomalyId;
    
    set((state) => ({
      feedbackState: state.feedbackState
        ? { ...state.feedbackState, show: false }
        : null,
    }));
    
    if (anomalyId) {
      get().removeAnomalyFromActive(anomalyId);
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
      const allProcessed = state.processedAnomalies.length === state.anomalies.length;
      const noActive = state.activeAnomalies.length === 0;
      
      if (state.status === 'playing' && allProcessed && noActive) {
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
    
    get().recordTimelineEvent('game_finished', state.anomalies[0]?.id || 'none', {
      totalScore: score.totalScore,
      accuracy: score.correctCount / score.totalCount,
    });

    set({
      status: 'finished',
      currentScore: score,
    });
  },

  resetGame: () => {
    const state = get();
    const preserveTeamName = state.trainingMode === 'team' ? state.teamName : '';
    const preserveMode = state.trainingMode;
    set({
      currentCase: null,
      anomalies: [],
      activeAnomalies: [],
      processedAnomalies: [],
      timeoutAnomalies: [],
      playerActions: [],
      timelineEvents: [],
      startTime: 0,
      elapsedTime: 0,
      status: 'idle',
      selectedAnomaly: null,
      currentScore: null,
      anomalyTimers: {},
      feedbackState: null,
      traineeName: '',
      teamName: preserveTeamName,
      trainingMode: preserveMode,
    });
  },

  getTotalScore: () => {
    const state = get();
    if (state.playerActions.length === 0) return null;
    return calculateTotalScore(state.playerActions, state.anomalies);
  },

  getCurrentTraineeResult: () => {
    const state = get();
    if (!state.currentScore || !state.currentCase) return null;

    const errorCategories = state.playerActions
      .filter((a) => !a.isCorrect)
      .map((a) => {
        const anomaly = state.anomalies.find((an) => an.id === a.anomalyId);
        return anomaly?.category;
      })
      .filter(Boolean) as AnomalyCategory[];

    return {
      id: generateId(),
      name: state.traineeName || '匿名学员',
      teamName: state.teamName || undefined,
      score: JSON.parse(JSON.stringify(state.currentScore)),
      accuracyRate: state.currentScore.correctCount / state.currentScore.totalCount,
      avgResponseTime: state.currentScore.actions
        .filter((a) => !a.isTimeout)
        .reduce((sum, a) => sum + a.responseTime, 0) /
        Math.max(1, state.currentScore.actions.filter((a) => !a.isTimeout).length),
      errorCategories: [...new Set(errorCategories)],
      caseId: state.currentCase.id,
      completedAt: Date.now(),
    };
  },

  addTraineeResult: (result) => {
    set((state) => ({
      traineeResults: [...state.traineeResults, result],
    }));
  },

  clearTraineeResults: () => {
    set({ traineeResults: [] });
  },
}));
