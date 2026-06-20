export type Difficulty = 'easy' | 'medium' | 'hard';
export type Urgency = 'low' | 'medium' | 'high';
export type DispatchTarget = 'driver' | 'maintenance' | 'backup' | 'qa';
export type ReviewType = 'phone' | 'onsite';
export type Priority = 'immediate' | 'normal' | 'low';
export type GameStatus = 'idle' | 'playing' | 'paused' | 'finished';
export type Trend = 'rising' | 'stable' | 'falling';
export type CargoGrade = 'A' | 'B' | 'C';

export interface Case {
  id: string;
  title: string;
  description: string;
  difficulty: Difficulty;
  anomalyCount: number;
  estimatedTime: number;
  learningObjectives: string[];
  anomalyIds: string[];
}

export interface TemperatureData {
  currentTemp: number;
  threshold: number;
  duration: number;
  history: { time: string; temp: number }[];
  trend: Trend;
}

export interface LocationData {
  currentLocation: string;
  destination: string;
  routeDeviation: number;
  estimatedArrival: string;
  vehicleId: string;
  driverName: string;
}

export interface CargoInfo {
  type: string;
  grade: CargoGrade;
  value: number;
  quantity: number;
  temperatureRequirement: { min: number; max: number };
}

export interface CorrectAction {
  primaryTarget: DispatchTarget;
  requireReview: boolean;
  reviewType?: ReviewType;
  priority: Priority;
}

export interface Explanation {
  whyCorrect: string;
  commonMistakes: string[];
  standardProcedure: string;
  keyLearning: string;
}

export interface Anomaly {
  id: string;
  caseId: string;
  title: string;
  briefDescription: string;
  urgency: Urgency;
  timeLimit: number;
  displayDelay: number;
  
  temperatureData: TemperatureData;
  locationData: LocationData;
  cargoInfo: CargoInfo;
  
  correctAction: CorrectAction;
  explanation: Explanation;
}

export interface PlayerAction {
  anomalyId: string;
  selectedTarget: DispatchTarget;
  addedReview: boolean;
  reviewType?: ReviewType;
  responseTime: number;
  isCorrect: boolean;
  timestamp: number;
  detailsViewed: boolean;
}

export interface Score {
  totalScore: number;
  speedScore: number;
  accuracyScore: number;
  normativityScore: number;
  correctCount: number;
  totalCount: number;
  actions: PlayerAction[];
}

export interface GameState {
  currentCase: Case | null;
  anomalies: Anomaly[];
  activeAnomalies: Anomaly[];
  processedAnomalies: string[];
  playerActions: PlayerAction[];
  startTime: number;
  currentTime: number;
  status: GameStatus;
  currentScore: number;
  selectedAnomaly: Anomaly | null;
}

export interface AnomalyWithState extends Anomaly {
  receivedAt: number;
  timeRemaining: number;
}

export const DISPATCH_TARGETS: { id: DispatchTarget; label: string; icon: string; color: string }[] = [
  { id: 'driver', label: '联系司机', icon: 'car', color: 'blue' },
  { id: 'maintenance', label: '派维修站', icon: 'wrench', color: 'orange' },
  { id: 'backup', label: '调备用车', icon: 'truck', color: 'green' },
  { id: 'qa', label: '报质控主管', icon: 'clipboard-check', color: 'purple' },
];

export const URGENCY_COLORS: Record<Urgency, string> = {
  low: 'bg-green-500',
  medium: 'bg-yellow-500',
  high: 'bg-red-500',
};

export const URGENCY_LABELS: Record<Urgency, string> = {
  low: '低危',
  medium: '中危',
  high: '高危',
};

export const DIFFICULTY_COLORS: Record<Difficulty, string> = {
  easy: 'bg-green-100 text-green-800',
  medium: 'bg-yellow-100 text-yellow-800',
  hard: 'bg-red-100 text-red-800',
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: '入门级',
  medium: '进阶级',
  hard: '专家级',
};
