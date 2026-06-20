import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Clock,
  AlertTriangle,
  Target,
  ChevronRight,
  Play,
  BookOpen,
  Star,
} from 'lucide-react';
import { CASES } from '@/data/cases';
import {
  DIFFICULTY_COLORS,
  DIFFICULTY_LABELS,
  Case,
} from '@/types';
import { useGameStore } from '@/store/gameStore';

export const CaseSelection = () => {
  const navigate = useNavigate();
  const [selectedCase, setSelectedCase] = useState<Case | null>(null);
  const startGame = useGameStore((state) => state.startGame);

  const handleStartGame = (caseData: Case) => {
    startGame(caseData);
    navigate(`/game/${caseData.id}`);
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
                    className={`px-3 py-1 rounded-full text-xs font-medium ${DIFFICULTY_COLORS[caseItem.difficulty]}`}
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
                      <li key={i} className="text-xs text-slate-300 flex items-start gap-2">
                        <ChevronRight size={12} className="mt-0.5 text-blue-400 flex-shrink-0" />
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
                      className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-xl flex items-center justify-center gap-2 transition-colors"
                    >
                      <Play size={18} />
                      开始演练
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
              <div className="text-3xl font-bold text-blue-400">{CASES.length}</div>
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
