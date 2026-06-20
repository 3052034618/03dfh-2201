import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Clock, CheckCircle, XCircle, Home, Eye } from 'lucide-react';
import { useGameStore } from '@/store/gameStore';
import { getCaseById } from '@/data/cases';
import { AnomalyCard } from '@/components/cards/AnomalyCard';
import { TemperatureChart } from '@/components/charts/TemperatureChart';
import { LocationPanel } from '@/components/panels/LocationPanel';
import { CargoPanel } from '@/components/panels/CargoPanel';
import { DispatchPanel } from '@/components/panels/DispatchPanel';
import { FeedbackOverlay } from '@/components/FeedbackOverlay';
import {
  DispatchTarget,
  ReviewType,
  URGENCY_LABELS,
} from '@/types';

export const GameBoard = () => {
  const { caseId } = useParams<{ caseId: string }>();
  const navigate = useNavigate();
  const gameStartTimeRef = useRef<number>(0);
  const [newAnomalyIds, setNewAnomalyIds] = useState<Set<string>>(new Set());

  const {
    currentCase,
    anomalies,
    activeAnomalies,
    selectedAnomaly,
    anomalyTimers,
    feedbackState,
    processedAnomalies,
    playerActions,
    status,
    currentScore,
    addAnomalyToActive,
    selectAnomaly,
    updateAnomalyTimer,
    processAnomaly,
    clearFeedback,
    setElapsedTime,
  } = useGameStore();

  const [detailsViewed, setDetailsViewed] = useState(false);
  const viewedDetails = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!caseId) return;
    
    const caseData = getCaseById(caseId);
    if (!caseData) {
      navigate('/');
      return;
    }

    if (status === 'idle') {
      navigate('/');
      return;
    }

    if (status === 'finished' && currentScore) {
      navigate(`/review/${caseId}`);
      return;
    }
  }, [caseId, status, currentScore, navigate]);

  useEffect(() => {
    if (status !== 'playing') return;

    gameStartTimeRef.current = Date.now();

    const anomalyTimeouts: NodeJS.Timeout[] = [];
    
    anomalies.forEach((anomaly) => {
      const timeout = setTimeout(() => {
        addAnomalyToActive(anomaly);
        setNewAnomalyIds((prev) => new Set(prev).add(anomaly.id));
        
        setTimeout(() => {
          setNewAnomalyIds((prev) => {
            const next = new Set(prev);
            next.delete(anomaly.id);
            return next;
          });
        }, 3000);
      }, anomaly.displayDelay * 1000);
      anomalyTimeouts.push(timeout);
    });

    return () => {
      anomalyTimeouts.forEach((t) => clearTimeout(t));
    };
  }, [anomalies, status, addAnomalyToActive]);

  useEffect(() => {
    if (status !== 'playing') return;

    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - gameStartTimeRef.current) / 1000);
      setElapsedTime(elapsed);

      activeAnomalies.forEach((anomaly) => {
        const currentTime = anomalyTimers[anomaly.id] ?? anomaly.timeLimit;
        const newTime = Math.max(0, currentTime - 0.1);
        updateAnomalyTimer(anomaly.id, newTime);

        if (newTime <= 0) {
          processAnomaly(anomaly.id, 'driver', false, undefined, false);
        }
      });
    }, 100);

    return () => clearInterval(interval);
  }, [
    status,
    activeAnomalies,
    anomalyTimers,
    updateAnomalyTimer,
    processAnomaly,
    setElapsedTime,
  ]);

  const handleSelectAnomaly = (anomaly: typeof activeAnomalies[0]) => {
    selectAnomaly(anomaly);
    setDetailsViewed(false);
  };

  const handleViewDetails = () => {
    setDetailsViewed(true);
    if (selectedAnomaly) {
      viewedDetails.current.add(selectedAnomaly.id);
    }
  };

  const handleDispatch = (
    target: DispatchTarget,
    addReview: boolean,
    reviewType?: ReviewType
  ) => {
    if (!selectedAnomaly) return;
    
    const hasViewedDetails = viewedDetails.current.has(selectedAnomaly.id);
    processAnomaly(
      selectedAnomaly.id,
      target,
      addReview,
      reviewType,
      hasViewedDetails
    );
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getCurrentScore = () => {
    if (playerActions.length === 0) return 0;
    return playerActions.filter((a) => a.isCorrect).length;
  };

  if (!currentCase) return null;

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <header className="bg-slate-800 border-b border-slate-700 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
            >
              <Home size={20} />
              <span className="text-sm">返回首页</span>
            </button>
            <div className="h-6 w-px bg-slate-700" />
            <div>
              <h1 className="font-bold text-lg">{currentCase.title}</h1>
              <p className="text-xs text-slate-400">
                已处理 {processedAnomalies.length} / {anomalies.length} 个异常
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <CheckCircle size={18} className="text-green-400" />
              <span className="text-green-400 font-mono">
                {getCurrentScore()}
              </span>
              <XCircle size={18} className="text-red-400" />
              <span className="text-red-400 font-mono">
                {playerActions.length - getCurrentScore()}
              </span>
            </div>
            <div className="flex items-center gap-2 bg-slate-700 px-4 py-2 rounded-lg">
              <Clock size={18} className="text-blue-400" />
              <span className="font-mono text-lg">
                {formatTime(useGameStore.getState().elapsedTime)}
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 lg:col-span-4 space-y-4 max-h-[calc(100vh-180px)] overflow-y-auto pr-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">异常队列</h2>
              <span className="text-xs text-slate-400">
                {activeAnomalies.length} 个待处理
              </span>
            </div>
            <AnimatePresence mode="popLayout">
              {activeAnomalies.map((anomaly) => (
                <AnomalyCard
                  key={anomaly.id}
                  anomaly={anomaly}
                  timeRemaining={anomalyTimers[anomaly.id] ?? anomaly.timeLimit}
                  isSelected={selectedAnomaly?.id === anomaly.id}
                  isNew={newAnomalyIds.has(anomaly.id)}
                  onClick={() => handleSelectAnomaly(anomaly)}
                />
              ))}
            </AnimatePresence>

            {activeAnomalies.length === 0 && (
              <div className="text-center py-12 text-slate-500">
                <Clock size={48} className="mx-auto mb-4 opacity-50" />
                <p>等待异常推送中...</p>
              </div>
            )}
          </div>

          <div className="col-span-12 lg:col-span-5 space-y-4">
            {selectedAnomaly ? (
              <>
                <div className="bg-slate-800/50 rounded-xl p-4 mb-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h2 className="text-xl font-bold text-white">
                        {selectedAnomaly.title}
                      </h2>
                      <p className="text-slate-400 text-sm">
                        {selectedAnomaly.briefDescription}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium bg-${
                      selectedAnomaly.urgency === 'high'
                        ? 'red'
                        : selectedAnomaly.urgency === 'medium'
                        ? 'yellow'
                        : 'green'
                    }-500 text-white`}
                    >
                      {URGENCY_LABELS[selectedAnomaly.urgency]}
                    </span>
                  </div>

                  {!detailsViewed ? (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleViewDetails}
                      className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-xl flex items-center justify-center gap-2 transition-colors"
                    >
                      <Eye size={18} />
                      查看详细信息
                    </motion.button>
                  ) : (
                    <div className="space-y-4">
                      <TemperatureChart data={selectedAnomaly.temperatureData} />
                      <div className="grid grid-cols-2 gap-4">
                        <LocationPanel data={selectedAnomaly.locationData} />
                        <CargoPanel data={selectedAnomaly.cargoInfo} />
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="bg-slate-800/30 rounded-xl p-12 text-center">
                <div className="text-6xl mb-4">📋</div>
                <h3 className="text-xl font-semibold text-slate-400 mb-2">
                  选择一个异常卡片
                </h3>
                <p className="text-slate-500 text-sm">
                  点击左侧异常卡片查看详情并进行派单决策
                </p>
              </div>
            )}
          </div>

          <div className="col-span-12 lg:col-span-3">
            <DispatchPanel
              onSubmit={handleDispatch}
              disabled={!selectedAnomaly || !detailsViewed}
            />

            {selectedAnomaly && !detailsViewed && (
              <div className="mt-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4">
                <p className="text-yellow-400 text-sm">
                  ⚠️ 请先查看温度曲线、车辆位置和货品等级后再进行派单决策
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      <FeedbackOverlay
        show={feedbackState?.show ?? false}
        isCorrect={feedbackState?.isCorrect ?? false}
        onClose={clearFeedback}
      />
    </div>
  );
};
