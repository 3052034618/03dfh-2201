import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  CheckCircle,
  XCircle,
  Clock,
  Target,
  FileText,
  AlertTriangle,
  BookOpen,
  Award,
  TrendingUp,
  BarChart3,
  Users,
  Download,
} from 'lucide-react';
import { useGameStore } from '@/store/gameStore';
import { getAnomalyById } from '@/data/anomalies';
import { getScoreRating, calculateSingleActionScore } from '@/utils/scoring';
import { TimelinePlayer } from '@/components/TimelinePlayer';
import {
  DISPATCH_TARGETS,
  PlayerAction,
  Anomaly,
  ANOMALY_CATEGORIES,
} from '@/types';

export const ReviewPage = () => {
  const { caseId } = useParams<{ caseId: string }>();
  const navigate = useNavigate();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const { 
    currentCase, 
    currentScore, 
    anomalies, 
    playerActions, 
    resetGame, 
    timelineEvents, 
    startTime,
    traineeName,
    teamName,
    trainingMode,
    getCurrentTraineeResult,
    addTraineeResult,
    traineeResults,
  } = useGameStore();

  useEffect(() => {
    if (trainingMode === 'team' && currentScore && !saved) {
      const result = getCurrentTraineeResult();
      if (result) {
        addTraineeResult(result);
        setSaved(true);
      }
    }
  }, [trainingMode, currentScore, saved, getCurrentTraineeResult, addTraineeResult]);

  const handleReplay = () => {
    if (currentCase) {
      resetGame();
      navigate('/');
    }
  };

  const getTargetLabel = (targetId: string) => {
    if (targetId === 'none') return '未处理';
    const target = DISPATCH_TARGETS.find((t) => t.id === targetId);
    return target?.label || targetId;
  };

  const getReviewLabel = (type?: string) => {
    if (!type) return '无';
    return type === 'phone' ? '电话复核' : '现场复核';
  };

  if (!currentScore || !currentCase) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">📊</div>
          <p className="text-slate-400 mb-4">暂无评分数据</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl transition-colors"
          >
            返回首页
          </button>
        </div>
      </div>
    );
  }

  const rating = getScoreRating(currentScore.totalScore);
  const correctRate = (currentScore.correctCount / currentScore.totalCount) * 100;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
    },
  };

  const ScoreRing = ({
    score,
    size = 200,
    strokeWidth = 16,
  }: {
    score: number;
    size?: number;
    strokeWidth?: number;
  }) => {
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const offset = circumference - (score / 100) * circumference;

    const getColor = () => {
      if (score >= 90) return '#22c55e';
      if (score >= 75) return '#3b82f6';
      if (score >= 60) return '#eab308';
      return '#ef4444';
    };

    return (
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#334155"
            strokeWidth={strokeWidth}
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={getColor()}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="text-4xl font-bold text-white"
          >
            {currentScore.totalScore.toFixed(0)}
          </motion.span>
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className={`text-lg font-medium ${rating.color}`}
          >
            {rating.label}
          </motion.span>
        </div>
      </div>
    );
  };

  const ScoreBar = ({
    label,
    value,
    max,
    color,
    icon: Icon,
  }: {
    label: string;
    value: number;
    max: number;
    color: string;
    icon: React.ElementType;
  }) => {
    const percentage = (value / max) * 100;

    return (
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Icon size={16} className="text-slate-400" />
            <span className="text-sm text-slate-300">{label}</span>
          </div>
          <span className="text-sm font-mono text-white">
            {value.toFixed(1)} / {max}
          </span>
        </div>
        <div className="h-3 bg-slate-700 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className={`h-full ${color} rounded-full`}
          />
        </div>
      </div>
    );
  };

  const ActionDetail = ({
    action,
    index,
  }: {
    action: PlayerAction;
    index: number;
  }) => {
    const anomaly = getAnomalyById(action.anomalyId) as Anomaly;
    if (!anomaly) return null;

    const scores = calculateSingleActionScore(action, anomaly);
    const totalPoints = scores.speedPoints + scores.accuracyPoints + scores.normativityPoints;
    const isExpanded = expandedId === action.anomalyId;

    return (
      <motion.div
        variants={itemVariants}
        className={`rounded-xl overflow-hidden border-2 transition-all ${
          action.isTimeout
            ? 'border-orange-500/30 bg-orange-500/5'
            : action.isCorrect
            ? 'border-green-500/30 bg-green-500/5'
            : 'border-red-500/30 bg-red-500/5'
        }`}
      >
        <div
          onClick={() => setExpandedId(isExpanded ? null : action.anomalyId)}
          className="p-4 cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  action.isTimeout
                    ? 'bg-orange-500/20'
                    : action.isCorrect
                    ? 'bg-green-500/20'
                    : 'bg-red-500/20'
                }`}
              >
                {action.isTimeout ? (
                  <Clock size={18} className="text-orange-400" />
                ) : action.isCorrect ? (
                  <CheckCircle size={18} className="text-green-400" />
                ) : (
                  <XCircle size={18} className="text-red-400" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500">#{index + 1}</span>
                  <span className="text-white font-medium">{anomaly.title}</span>
                </div>
                <div className="text-xs text-slate-400">
                  {anomaly.briefDescription}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-lg font-bold text-white">
                  {totalPoints.toFixed(1)}
                </div>
                <div className="text-xs text-slate-500">得分</div>
              </div>
              {isExpanded ? (
                <ChevronUp size={20} className="text-slate-400" />
              ) : (
                <ChevronDown size={20} className="text-slate-400" />
              )}
            </div>
          </div>
        </div>

        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="px-4 pb-4 border-t border-slate-700/50 pt-4">
                {action.isTimeout ? (
                  <div className="mb-4">
                    <div className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-4">
                      <div className="flex items-start gap-3">
                        <Clock size={20} className="text-orange-400 mt-0.5 flex-shrink-0" />
                        <div>
                          <div className="text-orange-400 font-medium mb-1">
                            超时未处理
                          </div>
                          <p className="text-slate-300 text-sm">
                            该异常在规定时间内未进行派单处置，已自动标记为未处理。
                          </p>
                          <div className="mt-3 text-sm text-slate-400">
                            正确处置：{getTargetLabel(anomaly.correctAction.primaryTarget)}
                            {anomaly.correctAction.requireReview
                              ? ` + ${getReviewLabel(anomaly.correctAction.reviewType)}`
                              : ''}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div className="bg-slate-800/50 rounded-lg p-3">
                    <div className="text-xs text-slate-400 mb-2 flex items-center gap-1">
                      <Target size={12} />
                      你的选择
                    </div>
                    <div className="text-white">
                      派单：{getTargetLabel(action.selectedTarget)}
                    </div>
                    <div className="text-slate-400 text-sm">
                      复核：{getReviewLabel(action.reviewType)}
                    </div>
                    <div className="text-slate-400 text-sm">
                      响应时间：{action.responseTime.toFixed(1)}秒
                    </div>
                  </div>

                  <div className="bg-slate-800/50 rounded-lg p-3">
                    <div className="text-xs text-slate-400 mb-2 flex items-center gap-1">
                      <CheckCircle size={12} />
                      正确答案
                    </div>
                    <div className="text-white">
                      派单：{getTargetLabel(anomaly.correctAction.primaryTarget)}
                    </div>
                    <div className="text-slate-400 text-sm">
                      复核：
                      {anomaly.correctAction.requireReview
                        ? getReviewLabel(anomaly.correctAction.reviewType)
                        : '无需复核'}
                    </div>
                  </div>
                </div>
                )}

                <div className="grid md:grid-cols-3 gap-3 mb-4">
                  <div className="bg-blue-500/10 rounded-lg p-3 text-center">
                    <div className="text-blue-400 text-xs mb-1">响应速度</div>
                    <div className="text-white font-bold">
                      +{scores.speedPoints.toFixed(1)}
                    </div>
                  </div>
                  <div className="bg-green-500/10 rounded-lg p-3 text-center">
                    <div className="text-green-400 text-xs mb-1">决策正确</div>
                    <div className="text-white font-bold">
                      +{scores.accuracyPoints.toFixed(1)}
                    </div>
                  </div>
                  <div className="bg-purple-500/10 rounded-lg p-3 text-center">
                    <div className="text-purple-400 text-xs mb-1">操作规范</div>
                    <div className="text-white font-bold">
                      +{scores.normativityPoints.toFixed(1)}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <AlertTriangle size={20} className="text-yellow-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <div className="text-yellow-400 font-medium mb-1">
                          为什么不能只电话提醒？
                        </div>
                        <p className="text-slate-300 text-sm">
                          {anomaly.explanation.whyCorrect}
                        </p>
                      </div>
                    </div>
                  </div>

                  {!action.isCorrect && anomaly.explanation.commonMistakes.length > 0 && (
                    <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                      <div className="text-red-400 font-medium mb-2 flex items-center gap-2">
                        <XCircle size={16} />
                        常见错误
                      </div>
                      <ul className="space-y-1">
                        {anomaly.explanation.commonMistakes.map((mistake, i) => (
                          <li key={i} className="text-slate-300 text-sm flex items-start gap-2">
                            <span className="text-red-400">•</span>
                            {mistake}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <FileText size={20} className="text-blue-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <div className="text-blue-400 font-medium mb-1">
                          标准处置流程
                        </div>
                        <p className="text-slate-300 text-sm">
                          {anomaly.explanation.standardProcedure}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <BookOpen size={20} className="text-green-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <div className="text-green-400 font-medium mb-1">
                          核心知识点
                        </div>
                        <p className="text-slate-300 text-sm">
                          {anomaly.explanation.keyLearning}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-between items-center mb-8"
        >
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">演练复盘</h1>
            <p className="text-slate-400">{currentCase.title}</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-xl transition-colors"
            >
              <Home size={18} />
              返回首页
            </button>
            <button
              onClick={handleReplay}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl transition-colors"
            >
              <RotateCcw size={18} />
              重新演练
            </button>
          </div>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid md:grid-cols-3 gap-6 mb-8"
        >
          <motion.div variants={itemVariants} className="md:col-span-1">
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 flex flex-col items-center">
              <Award size={48} className="text-yellow-400 mb-4" />
              <ScoreRing score={currentScore.totalScore} />
              <div className="mt-6 w-full space-y-4">
                <ScoreBar
                  label="响应速度"
                  value={currentScore.speedScore}
                  max={30}
                  color="bg-blue-500"
                  icon={Clock}
                />
                <ScoreBar
                  label="决策正确"
                  value={currentScore.accuracyScore}
                  max={50}
                  color="bg-green-500"
                  icon={Target}
                />
                <ScoreBar
                  label="操作规范"
                  value={currentScore.normativityScore}
                  max={20}
                  color="bg-purple-500"
                  icon={FileText}
                />
              </div>
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="md:col-span-2">
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 h-full">
              <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <BarChart3 size={24} className="text-blue-400" />
                统计概览
              </h2>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-slate-900/50 rounded-xl p-4 text-center">
                  <TrendingUp size={32} className="text-green-400 mx-auto mb-2" />
                  <div className="text-3xl font-bold text-white">
                    {correctRate.toFixed(0)}%
                  </div>
                  <div className="text-sm text-slate-400">正确率</div>
                </div>
                <div className="bg-slate-900/50 rounded-xl p-4 text-center">
                  <CheckCircle size={32} className="text-green-400 mx-auto mb-2" />
                  <div className="text-3xl font-bold text-white">
                    {currentScore.correctCount} / {currentScore.totalCount}
                  </div>
                  <div className="text-sm text-slate-400">正确数 / 总数</div>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm text-slate-400 font-medium">派单对象分布</h3>
                <div className="grid grid-cols-2 gap-3">
                  {DISPATCH_TARGETS.map((target) => {
                    const count = playerActions.filter(
                      (a) => a.selectedTarget === target.id && !a.isTimeout
                    ).length;
                    const correctCount = playerActions.filter(
                      (a) =>
                        a.selectedTarget === target.id &&
                        !a.isTimeout &&
                        getAnomalyById(a.anomalyId)?.correctAction.primaryTarget ===
                          target.id
                    ).length;
                    return (
                      <div
                        key={target.id}
                        className="bg-slate-900/50 rounded-lg p-3 flex items-center justify-between"
                      >
                        <span className="text-slate-300 text-sm">{target.label}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-white font-mono">{count}次</span>
                          <span className="text-green-400 text-sm">({correctCount}对)</span>
                        </div>
                      </div>
                    );
                  })}
                  {playerActions.some((a) => a.isTimeout) && (
                    <div className="bg-slate-900/50 rounded-lg p-3 flex items-center justify-between border border-orange-500/30">
                      <span className="text-orange-400 text-sm">超时未处理</span>
                      <span className="text-orange-400 font-mono">
                        {playerActions.filter((a) => a.isTimeout).length}次
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          variants={itemVariants}
          initial="hidden"
          animate="visible"
          className="mb-8"
        >
          <TimelinePlayer events={timelineEvents} startTime={startTime} />
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-4"
        >
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <FileText size={24} className="text-yellow-400" />
            逐题分析
          </h2>
          {playerActions.map((action, index) => (
            <ActionDetail key={action.anomalyId} action={action} index={index} />
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 bg-blue-500/10 border border-blue-500/30 rounded-2xl p-6"
        >
          <h3 className="text-lg font-bold text-blue-400 mb-3 flex items-center gap-2">
            <BookOpen size={24} />
            培训总结
          </h3>
          <div className="text-slate-300 space-y-2">
            <p>
              🎯 本次演练你处理了 <strong>{currentScore.totalCount}</strong>{' '}
              个异常事件，正确处置{' '}
              <strong>{currentScore.correctCount}</strong> 个，正确率{' '}
              <strong>{correctRate.toFixed(0)}%</strong>。
            </p>
            <p>
              ⏱️ 响应速度得分：{currentScore.speedScore.toFixed(1)}/30
              {currentScore.speedScore < 20 && ' - 建议提高决策速度'}
              {currentScore.speedScore >= 20 && currentScore.speedScore < 25 && ' - 响应速度良好'}
              {currentScore.speedScore >= 25 && ' - 响应速度优秀！'}
            </p>
            <p>
              🎯 决策准确性得分：{currentScore.accuracyScore.toFixed(1)}/50
              {currentScore.accuracyScore < 35 && ' - 建议加强异常类型判断'}
              {currentScore.accuracyScore >= 35 && currentScore.accuracyScore < 45 && ' - 决策准确性良好'}
              {currentScore.accuracyScore >= 45 && ' - 决策非常准确！'}
            </p>
            <p>
              📋 操作规范性得分：{currentScore.normativityScore.toFixed(1)}/20
              {currentScore.normativityScore < 12 && ' - 注意复核步骤的正确使用'}
              {currentScore.normativityScore >= 12 && currentScore.normativityScore < 18 && ' - 操作规范良好'}
              {currentScore.normativityScore >= 18 && ' - 操作非常规范！'}
            </p>
            <p className="mt-4 p-4 bg-slate-800/50 rounded-xl">
              💡 <strong>核心要点：</strong>
              冷链异常处置的关键是"先看详情、再做决策"。
              高价值A级货品（如疫苗、血液制品）需要最严格的复核标准；
              设备异常不能只看当前温度，要预判风险；
              多个异常并发时，按&quot;温度超标 → 设备故障 → 线路偏离&quot;的优先级处理。
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
