import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Home,
  Users,
  Award,
  TrendingUp,
  Clock,
  AlertTriangle,
  BarChart3,
  Trophy,
  Target,
  RefreshCw,
  Trash2,
  ChevronRight,
  User,
} from 'lucide-react';
import { useGameStore } from '@/store/gameStore';
import { CASES } from '@/data/cases';
import {
  TraineeResult,
  ANOMALY_CATEGORIES,
  AnomalyCategory,
} from '@/types';

export const TeamResultPage = () => {
  const navigate = useNavigate();
  const {
    traineeResults,
    teamName,
    clearTraineeResults,
    currentCase,
  } = useGameStore();

  const teamResult = useMemo(() => {
    if (traineeResults.length === 0) return null;

    const avgAccuracyRate =
      traineeResults.reduce((sum, r) => sum + r.accuracyRate, 0) /
      traineeResults.length;

    const avgResponseTime =
      traineeResults.reduce((sum, r) => sum + r.avgResponseTime, 0) /
      traineeResults.length;

    const errorCategoryCount: Record<string, number> = {};
    traineeResults.forEach((r) => {
      r.errorCategories.forEach((cat) => {
        errorCategoryCount[cat] = (errorCategoryCount[cat] || 0) + 1;
      });
    });

    const mostCommonErrors = Object.entries(errorCategoryCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([cat]) => cat as AnomalyCategory);

    const caseInfo = currentCase
      ? currentCase
      : CASES.find((c) => c.id === traineeResults[0]?.caseId);

    return {
      teamName: traineeResults[0]?.teamName || teamName || '未命名班组',
      caseId: traineeResults[0]?.caseId || '',
      caseTitle: caseInfo?.title || '未知案例',
      trainees: [...traineeResults].sort(
        (a, b) => b.score.totalScore - a.score.totalScore
      ),
      avgAccuracyRate,
      avgResponseTime,
      mostCommonErrors,
      completedAt: Date.now(),
    };
  }, [traineeResults, teamName, currentCase]);

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-400';
    if (score >= 75) return 'text-blue-400';
    if (score >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getScoreBg = (score: number) => {
    if (score >= 90) return 'bg-green-500';
    if (score >= 75) return 'bg-blue-500';
    if (score >= 60) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getRankBadge = (index: number) => {
    if (index === 0) return '🥇';
    if (index === 1) return '🥈';
    if (index === 2) return '🥉';
    return `#${index + 1}`;
  };

  const handleClearResults = () => {
    if (window.confirm('确定要清空所有学员成绩吗？此操作不可恢复。')) {
      clearTraineeResults();
      navigate('/');
    }
  };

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
      transition: {
        duration: 0.5,
      },
    },
  };

  if (!teamResult) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">📊</div>
          <p className="text-slate-400 mb-4">暂无班组成绩数据</p>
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-between items-center mb-8"
        >
          <div>
            <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
              <Users size={32} className="text-green-400" />
              班组训练成绩
            </h1>
            <p className="text-slate-400">
              {teamResult.teamName} · {teamResult.caseTitle}
            </p>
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
              onClick={handleClearResults}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl transition-colors"
            >
              <Trash2 size={18} />
              清空成绩
            </button>
          </div>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid md:grid-cols-3 gap-6 mb-8"
        >
          <motion.div variants={itemVariants}>
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 text-center">
              <Trophy size={40} className="text-yellow-400 mx-auto mb-3" />
              <div className="text-4xl font-bold text-white mb-1">
                {teamResult.trainees.length}
              </div>
              <div className="text-slate-400">参与学员</div>
            </div>
          </motion.div>

          <motion.div variants={itemVariants}>
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 text-center">
              <TrendingUp size={40} className="text-green-400 mx-auto mb-3" />
              <div
                className={`text-4xl font-bold mb-1 ${getScoreColor(
                  teamResult.avgAccuracyRate * 100
                )}`}
              >
                {(teamResult.avgAccuracyRate * 100).toFixed(1)}%
              </div>
              <div className="text-slate-400">平均正确率</div>
            </div>
          </motion.div>

          <motion.div variants={itemVariants}>
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 text-center">
              <Clock size={40} className="text-blue-400 mx-auto mb-3" />
              <div className="text-4xl font-bold text-white mb-1">
                {teamResult.avgResponseTime.toFixed(1)}s
              </div>
              <div className="text-slate-400">平均响应时间</div>
            </div>
          </motion.div>
        </motion.div>

        {teamResult.mostCommonErrors.length > 0 && (
          <motion.div
            variants={itemVariants}
            initial="hidden"
            animate="visible"
            className="mb-8"
          >
            <div className="bg-orange-500/10 border border-orange-500/30 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-orange-400 mb-4 flex items-center gap-2">
                <AlertTriangle size={24} />
                班组薄弱环节分析
              </h3>
              <div className="grid md:grid-cols-3 gap-4">
                {teamResult.mostCommonErrors.map((cat, idx) => {
                  const catInfo = ANOMALY_CATEGORIES[cat];
                  const count = traineeResults.filter((r) =>
                    r.errorCategories.includes(cat)
                  ).length;
                  return (
                    <div
                      key={cat}
                      className="bg-slate-800/50 rounded-xl p-4"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-white font-medium">
                          {catInfo.label}
                        </span>
                        <span className="text-orange-400 text-sm">
                          {count}/{traineeResults.length} 人出错
                        </span>
                      </div>
                      <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${getScoreBg(
                            (1 - count / traineeResults.length) * 100
                          )} rounded-full`}
                          style={{
                            width: `${(count / traineeResults.length) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="bg-slate-800/50 backdrop-blur-sm rounded-2xl overflow-hidden"
        >
          <div className="p-6 border-b border-slate-700">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <BarChart3 size={24} className="text-blue-400" />
              学员成绩排名
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-900/50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                    排名
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                    学员
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-medium text-slate-400 uppercase tracking-wider">
                    总分
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-medium text-slate-400 uppercase tracking-wider">
                    正确率
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-medium text-slate-400 uppercase tracking-wider">
                    平均响应
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                    易错类型
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {teamResult.trainees.map((trainee, index) => (
                  <TraineeRow
                    key={trainee.id}
                    trainee={trainee}
                    index={index}
                    getRankBadge={getRankBadge}
                    getScoreColor={getScoreColor}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 text-center"
        >
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-500 text-white font-medium rounded-xl transition-colors"
          >
            <RefreshCw size={18} />
            继续训练
          </button>
        </motion.div>
      </div>
    </div>
  );
};

const TraineeRow = ({
  trainee,
  index,
  getRankBadge,
  getScoreColor,
}: {
  trainee: TraineeResult;
  index: number;
  getRankBadge: (index: number) => string;
  getScoreColor: (score: number) => string;
}) => {
  return (
    <motion.tr
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
      className="hover:bg-slate-700/30 transition-colors"
    >
      <td className="px-6 py-4 whitespace-nowrap">
        <span className="text-2xl">{getRankBadge(index)}</span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
            <User size={20} className="text-blue-400" />
          </div>
          <div>
            <div className="text-white font-medium">{trainee.name}</div>
            <div className="text-xs text-slate-500">
              正确 {trainee.score.correctCount}/{trainee.score.totalCount}
            </div>
          </div>
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-center">
        <span
          className={`text-2xl font-bold ${getScoreColor(
            trainee.score.totalScore
          )}`}
        >
          {trainee.score.totalScore.toFixed(0)}
        </span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-center">
        <div className="flex items-center justify-center gap-2">
          <div className="w-20 h-2 bg-slate-700 rounded-full overflow-hidden">
            <div
              className={`h-full ${getScoreColor(
                trainee.accuracyRate * 100
              ).replace('text-', 'bg-')}`}
              style={{ width: `${trainee.accuracyRate * 100}%` }}
            />
          </div>
          <span className="text-sm text-slate-300">
            {(trainee.accuracyRate * 100).toFixed(0)}%
          </span>
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-center">
        <span className="text-white font-mono">
          {trainee.avgResponseTime.toFixed(1)}s
        </span>
      </td>
      <td className="px-6 py-4">
        {trainee.errorCategories.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {trainee.errorCategories.slice(0, 2).map((cat) => {
              const catInfo = ANOMALY_CATEGORIES[cat];
              return (
                <span
                  key={cat}
                  className="px-2 py-1 text-xs rounded-full bg-red-500/10 text-red-400 border border-red-500/30"
                >
                  {catInfo.label}
                </span>
              );
            })}
            {trainee.errorCategories.length > 2 && (
              <span className="px-2 py-1 text-xs rounded-full bg-slate-700 text-slate-400">
                +{trainee.errorCategories.length - 2}
              </span>
            )}
          </div>
        ) : (
          <span className="text-green-400 text-sm flex items-center gap-1">
            <Target size={14} />
            全部正确
          </span>
        )}
      </td>
    </motion.tr>
  );
};
