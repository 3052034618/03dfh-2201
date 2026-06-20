import { motion } from 'framer-motion';
import { AlertTriangle, Thermometer, MapPin, Package, Clock, AlertCircle, Info } from 'lucide-react';
import { RiskHint } from '@/types';

interface RiskHintPanelProps {
  hints: RiskHint[];
}

const getIcon = (iconName: string, severity: string) => {
  const colorClass = severity === 'danger' 
    ? 'text-red-400' 
    : severity === 'warning' 
    ? 'text-yellow-400' 
    : 'text-blue-400';

  switch (iconName) {
    case 'alert':
      return <AlertTriangle size={16} className={colorClass} />;
    case 'thermometer':
      return <Thermometer size={16} className={colorClass} />;
    case 'map':
      return <MapPin size={16} className={colorClass} />;
    case 'package':
      return <Package size={16} className={colorClass} />;
    case 'clock':
      return <Clock size={16} className={colorClass} />;
    default:
      return <Info size={16} className={colorClass} />;
  }
};

const getSeverityStyles = (severity: string) => {
  switch (severity) {
    case 'danger':
      return 'bg-red-500/10 border-red-500/30';
    case 'warning':
      return 'bg-yellow-500/10 border-yellow-500/30';
    default:
      return 'bg-blue-500/10 border-blue-500/30';
  }
};

const getSeverityBadge = (severity: string) => {
  switch (severity) {
    case 'danger':
      return (
        <span className="px-2 py-0.5 text-xs rounded-full bg-red-500/20 text-red-400 font-medium">
          高风险
        </span>
      );
    case 'warning':
      return (
        <span className="px-2 py-0.5 text-xs rounded-full bg-yellow-500/20 text-yellow-400 font-medium">
          中风险
        </span>
      );
    default:
      return (
        <span className="px-2 py-0.5 text-xs rounded-full bg-blue-500/20 text-blue-400 font-medium">
          提示
        </span>
      );
  }
};

export const RiskHintPanel = ({ hints }: RiskHintPanelProps) => {
  const dangerCount = hints.filter((h) => h.severity === 'danger').length;
  const warningCount = hints.filter((h) => h.severity === 'warning').length;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-slate-800/50 rounded-xl border border-slate-700 overflow-hidden"
    >
      <div className="p-4 border-b border-slate-700">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-white flex items-center gap-2">
            <AlertCircle size={18} className="text-blue-400" />
            风险分析提示
          </h3>
          <div className="flex items-center gap-2">
            {dangerCount > 0 && (
              <span className="flex items-center gap-1 text-xs text-red-400">
                <AlertTriangle size={12} />
                {dangerCount}
              </span>
            )}
            {warningCount > 0 && (
              <span className="flex items-center gap-1 text-xs text-yellow-400">
                <AlertTriangle size={12} />
                {warningCount}
              </span>
            )}
          </div>
        </div>
        <p className="text-xs text-slate-400 mt-1">
          根据异常信息自动分析，请综合判断
        </p>
      </div>

      <div className="p-3 space-y-2 max-h-[calc(100vh-400px)] overflow-y-auto">
        {hints.length === 0 ? (
          <div className="text-center py-6 text-slate-500">
            <Info size={24} className="mx-auto mb-2 opacity-50" />
            <p className="text-xs">暂无特别风险提示</p>
          </div>
        ) : (
          hints.map((hint, index) => (
            <motion.div
              key={hint.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`p-3 rounded-lg border ${getSeverityStyles(hint.severity)}`}
            >
              <div className="flex items-start gap-2">
                <div className="flex-shrink-0 mt-0.5">
                  {getIcon(hint.icon, hint.severity)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-slate-300">
                      {hint.category}
                    </span>
                    {getSeverityBadge(hint.severity)}
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {hint.hint}
                  </p>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      <div className="p-3 bg-slate-800/50 border-t border-slate-700">
        <p className="text-xs text-slate-500 text-center">
          💡 提示：风险分析仅供参考，请结合实际情况综合判断
        </p>
      </div>
    </motion.div>
  );
};
