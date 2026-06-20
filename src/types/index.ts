export type Difficulty = 'easy' | 'medium' | 'hard';
export type Urgency = 'low' | 'medium' | 'high';
export type DispatchTarget = 'driver' | 'maintenance' | 'backup' | 'qa' | 'none';
export type ReviewType = 'phone' | 'onsite';
export type Priority = 'immediate' | 'normal' | 'low';
export type GameStatus = 'idle' | 'playing' | 'paused' | 'finished';
export type Trend = 'rising' | 'stable' | 'falling';
export type CargoGrade = 'A' | 'B' | 'C';
export type EventType = 
  | 'anomaly_received' 
  | 'details_viewed' 
  | 'dispatch_selected' 
  | 'review_added' 
  | 'action_submitted'
  | 'timeout'
  | 'game_finished';
export type TrainingMode = 'solo' | 'team';
export type AnomalyCategory = 'temperature' | 'equipment' | 'location' | 'documentation' | 'other';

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
  category: AnomalyCategory;
  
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
  isTimeout?: boolean;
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

export interface TimelineEvent {
  id: string;
  type: EventType;
  anomalyId: string;
  anomalyTitle: string;
  timestamp: number;
  relativeTime: number;
  description: string;
  details?: Record<string, unknown>;
}

export interface RiskHint {
  id: string;
  category: string;
  hint: string;
  icon: string;
  severity: 'info' | 'warning' | 'danger';
}

export interface TraineeResult {
  id: string;
  name: string;
  teamName?: string;
  score: Score;
  accuracyRate: number;
  avgResponseTime: number;
  errorCategories: AnomalyCategory[];
  caseId: string;
  completedAt: number;
}

export interface TeamResult {
  teamName: string;
  caseId: string;
  caseTitle: string;
  trainees: TraineeResult[];
  avgAccuracyRate: number;
  avgResponseTime: number;
  mostCommonErrors: AnomalyCategory[];
  completedAt: number;
}

export const ANOMALY_CATEGORIES: Record<AnomalyCategory, { label: string; color: string }> = {
  temperature: { label: '温度异常', color: 'red' },
  equipment: { label: '设备故障', color: 'orange' },
  location: { label: '线路偏离', color: 'yellow' },
  documentation: { label: '单证问题', color: 'blue' },
  other: { label: '其他异常', color: 'gray' },
};

export const EVENT_TYPE_LABELS: Record<EventType, { label: string; color: string; icon: string }> = {
  anomaly_received: { label: '异常到达', color: 'blue', icon: 'bell' },
  details_viewed: { label: '查看详情', color: 'cyan', icon: 'eye' },
  dispatch_selected: { label: '选择派单', color: 'purple', icon: 'pointer' },
  review_added: { label: '追加复核', color: 'yellow', icon: 'clipboard' },
  action_submitted: { label: '提交决策', color: 'green', icon: 'check' },
  timeout: { label: '超时未处理', color: 'red', icon: 'clock' },
  game_finished: { label: '演练结束', color: 'gray', icon: 'flag' },
};
