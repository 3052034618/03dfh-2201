import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Clock, 
  Eye, 
  CheckCircle, 
  AlertTriangle, 
  Bell, 
  Pointer,
  Clipboard,
  Flag,
  XCircle
} from 'lucide-react';
import { TimelineEvent, EVENT_TYPE_LABELS } from '@/types';

interface TimelinePlayerProps {
  events: TimelineEvent[];
  startTime: number;
}

const getEventIcon = (type: string) => {
  const iconClass = 'w-4 h-4';
  switch (type) {
    case 'anomaly_received':
      return <Bell className={iconClass} />;
    case 'details_viewed':
      return <Eye className={iconClass} />;
    case 'dispatch_selected':
      return <Pointer className={iconClass} />;
    case 'review_added':
      return <Clipboard className={iconClass} />;
    case 'action_submitted':
      return <CheckCircle className={iconClass} />;
    case 'timeout':
      return <XCircle className={iconClass} />;
    case 'game_finished':
      return <Flag className={iconClass} />;
    default:
      return <Clock className={iconClass} />;
  }
};

const getEventColor = (type: string) => {
  switch (type) {
    case 'anomaly_received':
      return 'bg-blue-500 border-blue-500 text-blue-400';
    case 'details_viewed':
      return 'bg-cyan-500 border-cyan-500 text-cyan-400';
    case 'dispatch_selected':
      return 'bg-purple-500 border-purple-500 text-purple-400';
    case 'review_added':
      return 'bg-yellow-500 border-yellow-500 text-yellow-400';
    case 'action_submitted':
      return 'bg-green-500 border-green-500 text-green-400';
    case 'timeout':
      return 'bg-red-500 border-red-500 text-red-400';
    case 'game_finished':
      return 'bg-gray-500 border-gray-500 text-gray-400';
    default:
      return 'bg-slate-500 border-slate-500 text-slate-400';
  }
};

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

export const TimelinePlayer = ({ events, startTime }: TimelinePlayerProps) => {
  const [currentIndex, setCurrentIndex] = useState(events.length - 1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isPlayingRef = useRef(false);
  const currentIndexRef = useRef(currentIndex);

  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  const stopTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (isPlaying) {
      const baseDelay = 2000;
      const interval = Math.max(300, baseDelay / playbackSpeed);

      timerRef.current = setInterval(() => {
        const next = currentIndexRef.current + 1;
        if (next >= events.length) {
          setIsPlaying(false);
          stopTimer();
          return;
        }
        setCurrentIndex(next);
      }, interval);
    } else {
      stopTimer();
    }

    return () => stopTimer();
  }, [isPlaying, playbackSpeed, events.length, stopTimer]);

  const handlePlayPause = useCallback(() => {
    if (!isPlaying) {
      if (currentIndex >= events.length - 1) {
        setCurrentIndex(0);
      }
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
    }
  }, [isPlaying, currentIndex, events.length]);

  const handleReset = useCallback(() => {
    setCurrentIndex(0);
    setIsPlaying(false);
  }, []);

  const handleSkipForward = useCallback(() => {
    setCurrentIndex(Math.min(currentIndexRef.current + 1, events.length - 1));
    setIsPlaying(false);
  }, [events.length]);

  const handleSkipBack = useCallback(() => {
    setCurrentIndex(Math.max(currentIndexRef.current - 1, 0));
    setIsPlaying(false);
  }, []);

  const handleEventClick = useCallback((index: number) => {
    setCurrentIndex(index);
    setIsPlaying(false);
  }, []);

  const cycleSpeed = useCallback(() => {
    setPlaybackSpeed((prev) => (prev === 1 ? 2 : prev === 2 ? 3 : 1));
  }, []);

  if (events.length === 0) {
    return (
      <div className="bg-slate-800/50 rounded-xl p-8 text-center">
        <Clock className="w-12 h-12 mx-auto mb-4 text-slate-500 opacity-50" />
        <p className="text-slate-400">暂无时间轴数据</p>
      </div>
    );
  }

  const currentEvent = events[currentIndex];
  const totalDuration = events[events.length - 1]?.relativeTime || 0;

  return (
    <div className="bg-slate-800/50 rounded-xl border border-slate-700 overflow-hidden">
      <div className="p-4 border-b border-slate-700">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-white flex items-center gap-2">
            <Clock size={18} className="text-blue-400" />
            时间轴回放
          </h3>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">
              共 {events.length} 个事件
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 mb-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleReset}
            className="p-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300 transition-colors"
            title="重置"
          >
            <SkipBack size={16} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleSkipBack}
            className="p-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300 transition-colors"
            title="上一个"
          >
            <SkipBack size={16} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handlePlayPause}
            className="p-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition-colors"
          >
            {isPlaying ? <Pause size={18} /> : <Play size={18} />}
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleSkipForward}
            className="p-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300 transition-colors"
            title="下一个"
          >
            <SkipForward size={16} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={cycleSpeed}
            className="px-3 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300 text-sm font-medium transition-colors"
          >
            {playbackSpeed}x
          </motion.button>
          
          <div className="flex-1" />
          
          <div className="text-sm font-mono text-slate-300">
            {formatTime(currentEvent?.relativeTime || 0)}
            <span className="text-slate-500 mx-1">/</span>
            {formatTime(totalDuration)}
          </div>
        </div>

        <div className="relative h-2 bg-slate-700 rounded-full overflow-hidden">
          <motion.div
            className="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full"
            initial={false}
            animate={{
              width: `${((currentIndex + 1) / events.length) * 100}%`,
            }}
          />
          <div
            className="absolute top-0 left-0 h-full cursor-pointer"
            style={{ width: '100%' }}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = e.clientX - rect.left;
              const percentage = x / rect.width;
              const index = Math.floor(percentage * events.length);
              setCurrentIndex(Math.min(index, events.length - 1));
              setIsPlaying(false);
            }}
          />
        </div>
      </div>

      <div className="p-4 bg-slate-900/30 border-b border-slate-700">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex items-start gap-4"
          >
            <div className={`p-2 rounded-lg ${getEventColor(currentEvent.type).split(' ')[0]} bg-opacity-20`}>
              <div className={getEventColor(currentEvent.type).split(' ')[2]}>
                {getEventIcon(currentEvent.type)}
              </div>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-medium text-white">
                  {EVENT_TYPE_LABELS[currentEvent.type]?.label || currentEvent.type}
                </span>
                <span className="text-xs text-slate-500 font-mono">
                  {formatTime(currentEvent.relativeTime)}
                </span>
              </div>
              <p className="text-slate-300 text-sm">
                {currentEvent.description}
              </p>
              {currentEvent.details && Object.keys(currentEvent.details).length > 0 && (
                <div className="mt-2 p-2 bg-slate-800/50 rounded-lg">
                  <p className="text-xs text-slate-400">
                    {Object.entries(currentEvent.details)
                      .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
                      .join(' | ')}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="p-4 max-h-64 overflow-y-auto">
        <div className="relative">
          <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-slate-700" />
          
          {events.map((event, index) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.03 }}
              onClick={() => handleEventClick(index)}
              className={`relative flex items-start gap-4 pb-4 cursor-pointer group ${
                index === currentIndex ? 'opacity-100' : 'opacity-60 hover:opacity-100'
              }`}
            >
              <div
                className={`relative z-10 w-10 h-10 rounded-full border-2 flex items-center justify-center ${
                  index <= currentIndex
                    ? getEventColor(event.type)
                    : 'bg-slate-800 border-slate-600 text-slate-500'
                } transition-all ${
                  index === currentIndex ? 'ring-2 ring-offset-2 ring-offset-slate-800 ring-blue-500 scale-110' : ''
                }`}
              >
                {getEventIcon(event.type)}
              </div>
              
              <div className="flex-1 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-white">
                    {EVENT_TYPE_LABELS[event.type]?.label || event.type}
                  </span>
                  <span className="text-xs text-slate-500 font-mono">
                    {formatTime(event.relativeTime)}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">
                  {event.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="p-3 bg-slate-800/30 border-t border-slate-700">
        <div className="flex items-center justify-center gap-4 text-xs text-slate-500 flex-wrap">
          <div className="flex items-center gap-1">
            <Bell size={12} className="text-blue-400" />
            <span>异常到达</span>
          </div>
          <div className="flex items-center gap-1">
            <Eye size={12} className="text-cyan-400" />
            <span>查看详情</span>
          </div>
          <div className="flex items-center gap-1">
            <Pointer size={12} className="text-purple-400" />
            <span>选择派单</span>
          </div>
          <div className="flex items-center gap-1">
            <Clipboard size={12} className="text-yellow-400" />
            <span>追加复核</span>
          </div>
          <div className="flex items-center gap-1">
            <CheckCircle size={12} className="text-green-400" />
            <span>提交决策</span>
          </div>
          <div className="flex items-center gap-1">
            <XCircle size={12} className="text-red-400" />
            <span>超时</span>
          </div>
        </div>
      </div>
    </div>
  );
};
