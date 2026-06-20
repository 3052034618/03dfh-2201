import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Clock,
  AlertTriangle,
  Target,
  ChevronRight,
  Play,
  BookOpen,
  Star,
  Users,
  User,
  ArrowRight,
  X,
} from 'lucide-react';
import { CASES } from '@/data/cases';
import {
  DIFFICULTY_COLORS,
  DIFFICULTY_LABELS,
  Case,
  TrainingMode,
} from '@/types';
import { useGameStore } from '@/store/gameStore';

export const CaseSelection = () => {
  const navigate = useNavigate();
  const [selectedCase, setSelectedCase] = useState<Case | null>(null);
  const storeTrainingMode = useGameStore((state) => state.trainingMode);
  const storeTeamName = useGameStore((state) => state.teamName);
  const [trainingMode, setTrainingMode] = useState<TrainingMode>(storeTrainingMode);
  const [showTeamSetup, setShowTeamSetup] = useState(storeTrainingMode === 'team');
  const [traineeName, setTraineeName] = useState('');
  const [teamName, setTeamName] = useState(storeTeamName);
  const startGame = useGameStore((state) => state.startGame);
  const traineeResults = useGameStore((state) => state.traineeResults);
  const clearTraineeResults = useGameStore((state) => state.clearTraineeResults);

  useEffect(() => {
    if (storeTrainingMode === 'team') {
      setTrainingMode('team');
      setShowTeamSetup(true);
    }
    if (storeTeamName) {
      setTeamName(storeTeamName);
    }
  }, [storeTrainingMode, storeTeamName]);

  const handleStartGame = (caseData: Case) => {
    if (trainingMode === 'team' && traineeName.trim()) {
      startGame(caseData, trainingMode, traineeName.trim(), teamName.trim());
    } else {
      startGame(caseData, trainingMode);
    }
    navigate(`/game/${caseData.id}`);
  };

  const handleTeamModeSelect = (mode: TrainingMode) => {
    setTrainingMode(mode);
    if (mode === 'team') {
      setShowTeamSetup(true);
    } else {
      setShowTeamSetup(false);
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 bg-blue-500/10 text-blue-400 px-4 py-2 rounded-full text-sm mb-6">
            <BookOpen size={16} />
            <span>冷链异常处置模拟训练平台</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            冷链异常派单演练
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            在模拟值班界面接收连续出现的异常卡片，练习判断温度异常、线路偏离、设备故障等场景的正确处置方式
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-8"
        >
          <div className="max-w-md mx-auto">
            <h3 className="text-sm font-medium text-slate-400 mb-3 text-center">
              选择训练模式
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleTeamModeSelect('solo')}
                className={`p-4 rounded-xl border-2 transition-all ${
                  trainingMode === 'solo'
                    ? 'border-blue-500 bg-blue-500/10'
                    : 'border-slate-700 bg-slate-800/50 hover:border-slate-600'
                }`}
              >
                <User
                  size={24}
                  className={`mx-auto mb-2 ${
                    trainingMode === 'solo' ? 'text-blue-400' : 'text-slate-400'
                  }`}
                />
                <div
                  className={`font-medium ${
                  trainingMode === 'solo' ? 'text-white' : 'text-slate-300'
                }`}
                >
                  个人训练
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  独立完成演练
                </div>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleTeamModeSelect('team')}
                className={`p-4 rounded-xl border-2 transition-all ${
                  trainingMode === 'team'
                    ? 'border-green-500 bg-green-500/10'
                    : 'border-slate-700 bg-slate-800/50 hover:border-slate-600'
                }`}
              >
                <Users
                  size={24}
                  className={`mx-auto mb-2 ${
                    trainingMode === 'team' ? 'text-green-400' : 'text-slate-400'
                  }`}
                />
                <div
                  className={`font-medium ${
                    trainingMode === 'team' ? 'text-white' : 'text-slate-300'
                  }`}
                >
                  班组训练
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  多人轮流转岗练习
                </div>
              </motion.button>
            </div>
          </div>
        </motion.div>

        <AnimatePresence>
          {showTeamSetup && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="max-w-md mx-auto mb-8 overflow-hidden"
            >
              <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-medium text-white">班组训练设置</h3>
                  <button
                    onClick={() => setShowTeamSetup(false)}
                    className="text-slate-400 hover:text-white"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">
                      班组名称（可选）
                    </label>
                    <input
                      type="text"
                      value={teamName}
                      onChange={(e) => setTeamName(e.target.value)}
                      placeholder="例如：调度一班"
                      className="w-full px-4 py-2 bg-slate-900/50 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-green-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">
                      学员姓名 <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={traineeName}
                      onChange={(e) => setTraineeName(e.target.value)}
                      placeholder="请输入您的姓名"
                      className="w-full px-4 py-2 bg-slate-900/50 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-green-500"
                    />
                  </div>
                  {traineeResults.length > 0 && (
                    <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm text-green-400">
                            已完成 {traineeResults.length} 人
                          </div>
                          <div className="text-xs text-slate-400">
                            点击下方查看班组成绩
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/team-result`);
                          }}
                          className="px-3 py-1 bg-green-600 hover:bg-green-500 text-white text-sm rounded-lg flex items-center gap-1"
                        >
                          查看 <ArrowRight size={14} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {CASES.map((caseItem, index) => (
            <motion.div
              key={caseItem.id}
              variants={itemVariants}
              whileHover={{ y: -8, scale: 1.02 }}
              onClick={() => setSelectedCase(caseItem)}
              className={`relative bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border-2 transition-all duration-300 cursor-pointer ${
                selectedCase?.id === caseItem.id
                  ? 'border-blue-500 bg-slate-800'
                  : 'border-slate-700 hover:border-slate-600'
              }`}
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-500/20 to-transparent rounded-bl-full" />

              <div className="relative">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-2">
                    {Array.from({ length: index + 1 }).map((_, i) => (
                      <Star
                        key={i}
                        size={18}
                        className="text-yellow-400 fill-yellow-400"
                      />
                    ))}
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      DIFFICULTY_COLORS[caseItem.difficulty]
                    }`}
                  >
                    {DIFFICULTY_LABELS[caseItem.difficulty]}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-white mb-2">
                  {caseItem.title}
                </h3>
                <p className="text-slate-400 text-sm mb-4">
                  {caseItem.description}
                </p>

                <div className="flex items-center gap-4 text-sm text-slate-400 mb-4">
                  <div className="flex items-center gap-1">
                    <AlertTriangle size={14} />
                    <span>{caseItem.anomalyCount} 个异常</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock size={14} />
                    <span>约 {caseItem.estimatedTime} 分钟</span>
                  </div>
                </div>

                <div className="border-t border-slate-700 pt-4">
                  <div className="text-xs text-slate-400 mb-2 flex items-center gap-1">
                    <Target size={12} />
                    <span>学习目标</span>
                  </div>
                  <ul className="space-y-1">
                    {caseItem.learningObjectives.slice(0, 3).map((obj, i) => (
                      <li
                        key={i}
                        className="text-xs text-slate-300 flex items-start gap-2"
                      >
                        <ChevronRight
                          size={12}
                          className="mt-0.5 text-blue-400 flex-shrink-0"
                        />
                        <span>{obj}</span>
                      </li>
                    ))}
                    {caseItem.learningObjectives.length > 3 && (
                      <li className="text-xs text-slate-500">
                      还有 {caseItem.learningObjectives.length - 3} 项...
                    </li>
                  )}
                  </ul>
                </div>

                {selectedCase?.id === caseItem.id && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-4 pt-4 border-t border-slate-700"
                  >
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStartGame(caseItem);
                      }}
                      disabled={trainingMode === 'team' && !traineeName.trim()}
                      className={`w-full py-3 font-medium rounded-xl flex items-center justify-center gap-2 transition-colors ${
                        trainingMode === 'team' && !traineeName.trim()
                          ? 'bg-slate-600 cursor-not-allowed text-slate-400'
                          : 'bg-blue-600 hover:bg-blue-500 text-white'
                      }`}
                    >
                      <Play size={18} />
                      {trainingMode === 'team' && !traineeName.trim()
                        ? '请先输入学员姓名'
                        : '开始演练'}
                    </button>
                  </motion.div>
                )}
              </div>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-12 text-center"
        >
          <div className="inline-flex items-center gap-6 bg-slate-800/50 backdrop-blur-sm rounded-2xl px-8 py-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-400">
              {CASES.length}
            </div>
            <div className="text-xs text-slate-400">演练案例</div>
          </div>
          <div className="w-px h-12 bg-slate-700" />
          <div className="text-center">
            <div className="text-3xl font-bold text-green-400">19</div>
            <div className="text-xs text-slate-400">异常场景</div>
          </div>
          <div className="w-px h-12 bg-slate-700" />
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-400">4</div>
            <div className="text-xs text-slate-400">派单选项</div>
          </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
