import { motion } from 'framer-motion';
import { Thermometer, MapPin, AlertTriangle, Clock } from 'lucide-react';
import { Anomaly, URGENCY_COLORS, URGENCY_LABELS } from '@/types';

interface AnomalyCardProps {
  anomaly: Anomaly;
  timeRemaining: number;
  isSelected: boolean;
  isNew?: boolean;
  onClick: () => void;
}

export const AnomalyCard = ({
  anomaly,
  timeRemaining,
  isSelected,
  isNew = false,
  onClick,
}: AnomalyCardProps) => {
  const urgencyColor = URGENCY_COLORS[anomaly.urgency];
  const urgencyLabel = URGENCY_LABELS[anomaly.urgency];

  const getTimeProgress = () => {
    const progress = (timeRemaining / anomaly.timeLimit) * 100;
    return Math.max(0, Math.min(100, progress));
  };

  const getProgressColor = () => {
    const progress = getTimeProgress();
    if (progress > 60) return 'bg-green-500';
    if (progress > 30) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <motion.div
      layout
      initial={{ x: 300, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: -300, opacity: 0 }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`relative overflow-hidden rounded-xl cursor-pointer transition-all duration-200 ${
        isSelected
          ? 'ring-2 ring-blue-500 bg-slate-700'
          : 'bg-slate-800 hover:bg-slate-750'
      }`}
    >
      {isNew && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full animate-pulse"
        >
          NEW
        </motion.div>
      )}

      <div className={`h-1.5 ${urgencyColor}`} />

      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-white font-semibold text-sm pr-8">{anomaly.title}</h3>
          <span
            className={`text-xs px-2 py-0.5 rounded-full ${urgencyColor} text-white font-medium`}
          >
            {urgencyLabel}
          </span>
        </div>

        <p className="text-slate-300 text-sm mb-3">{anomaly.briefDescription}</p>

        <div className="flex items-center gap-4 text-xs text-slate-400 mb-3">
          <div className="flex items-center gap-1">
            <Thermometer size={12} />
            <span>{anomaly.temperatureData.currentTemp.toFixed(1)}℃</span>
          </div>
          <div className="flex items-center gap-1">
            <MapPin size={12} />
            <span>{anomaly.locationData.vehicleId}</span>
          </div>
          {anomaly.locationData.routeDeviation > 0 && (
            <div className="flex items-center gap-1 text-orange-400">
              <AlertTriangle size={12} />
              <span>偏离{anomaly.locationData.routeDeviation}km</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Clock size={14} className="text-slate-400" />
          <div className="flex-1 h-2 bg-slate-700 rounded-full overflow-hidden">
            <motion.div
              className={`h-full ${getProgressColor()} transition-colors duration-300`}
              initial={{ width: '100%' }}
              animate={{ width: `${getTimeProgress()}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
          <span
            className={`text-sm font-mono font-bold ${
              timeRemaining < 10 ? 'text-red-400 animate-pulse' : 'text-slate-300'
            }`}
          >
            {formatTime(timeRemaining)}
          </span>
        </div>
      </div>
    </motion.div>
  );
};
