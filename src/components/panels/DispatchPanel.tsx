import { useState } from 'react';
import { motion } from 'framer-motion';
import { Car, Wrench, Truck, ClipboardCheck, Phone, MapPin, Send } from 'lucide-react';
import { DispatchTarget, ReviewType, DISPATCH_TARGETS } from '@/types';

interface DispatchPanelProps {
  onSubmit: (target: DispatchTarget, addReview: boolean, reviewType?: ReviewType) => void;
  disabled?: boolean;
}

export const DispatchPanel = ({ onSubmit, disabled = false }: DispatchPanelProps) => {
  const [selectedTarget, setSelectedTarget] = useState<DispatchTarget | null>(null);
  const [addReview, setAddReview] = useState(false);
  const [reviewType, setReviewType] = useState<ReviewType>('phone');

  const getTargetIcon = (target: DispatchTarget) => {
    switch (target) {
      case 'driver':
        return <Car size={28} />;
      case 'maintenance':
        return <Wrench size={28} />;
      case 'backup':
        return <Truck size={28} />;
      case 'qa':
        return <ClipboardCheck size={28} />;
    }
  };

  const getTargetColor = (target: DispatchTarget, isSelected: boolean) => {
    if (isSelected) {
      switch (target) {
        case 'driver':
          return 'bg-blue-600 border-blue-400';
        case 'maintenance':
          return 'bg-orange-600 border-orange-400';
        case 'backup':
          return 'bg-green-600 border-green-400';
        case 'qa':
          return 'bg-purple-600 border-purple-400';
      }
    }
    return 'bg-slate-800 border-slate-600 hover:bg-slate-700';
  };

  const handleSubmit = () => {
    if (!selectedTarget) return;
    onSubmit(selectedTarget, addReview, addReview ? reviewType : undefined);
    setSelectedTarget(null);
    setAddReview(false);
    setReviewType('phone');
  };

  return (
    <div className="bg-slate-800/50 rounded-lg p-4">
      <h3 className="text-white font-medium mb-4 flex items-center gap-2">
        <Send size={18} className="text-yellow-400" />
        派单决策
      </h3>

      <div className="grid grid-cols-2 gap-3 mb-4">
        {DISPATCH_TARGETS.map((target) => (
          <motion.button
            key={target.id}
            whileHover={{ scale: disabled ? 1 : 1.02 }}
            whileTap={{ scale: disabled ? 1 : 0.98 }}
            onClick={() => !disabled && setSelectedTarget(target.id)}
            disabled={disabled}
            className={`p-4 rounded-xl border-2 transition-all duration-200 ${getTargetColor(
              target.id,
              selectedTarget === target.id
            )} ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
          >
            <div
              className={`mb-2 ${
                selectedTarget === target.id ? 'text-white' : 'text-slate-400'
              }`}
            >
              {getTargetIcon(target.id)}
            </div>
            <div
              className={`text-sm font-medium ${
                selectedTarget === target.id ? 'text-white' : 'text-slate-300'
              }`}
            >
              {target.label}
            </div>
          </motion.button>
        ))}
      </div>

      <div className="border-t border-slate-700 pt-4 mb-4">
        <div className="flex items-center gap-2 mb-3">
          <input
            type="checkbox"
            id="addReview"
            checked={addReview}
            onChange={(e) => setAddReview(e.target.checked)}
            disabled={disabled || !selectedTarget}
            className="w-4 h-4 rounded bg-slate-700 border-slate-600 text-blue-600 focus:ring-blue-500 focus:ring-offset-0"
          />
          <label
            htmlFor="addReview"
            className={`text-sm ${
              disabled || !selectedTarget ? 'text-slate-500' : 'text-slate-300'
            }`}
          >
            追加复核步骤
          </label>
        </div>

        {addReview && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="pl-6 space-y-2"
          >
            <div className="text-xs text-slate-400 mb-2">复核方式：</div>
            <div className="flex gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="reviewType"
                  value="phone"
                  checked={reviewType === 'phone'}
                  onChange={() => setReviewType('phone')}
                  className="w-4 h-4 bg-slate-700 border-slate-600 text-blue-600 focus:ring-blue-500"
                />
                <Phone size={14} className="text-blue-400" />
                <span className="text-sm text-slate-300">电话复核</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="reviewType"
                  value="onsite"
                  checked={reviewType === 'onsite'}
                  onChange={() => setReviewType('onsite')}
                  className="w-4 h-4 bg-slate-700 border-slate-600 text-blue-600 focus:ring-blue-500"
                />
                <MapPin size={14} className="text-orange-400" />
                <span className="text-sm text-slate-300">现场复核</span>
              </label>
            </div>
          </motion.div>
        )}
      </div>

      <motion.button
        whileHover={{ scale: selectedTarget && !disabled ? 1.02 : 1 }}
        whileTap={{ scale: selectedTarget && !disabled ? 0.98 : 1 }}
        onClick={handleSubmit}
        disabled={!selectedTarget || disabled}
        className={`w-full py-3 rounded-xl font-medium transition-all duration-200 ${
          selectedTarget && !disabled
            ? 'bg-blue-600 hover:bg-blue-500 text-white'
            : 'bg-slate-700 text-slate-500 cursor-not-allowed'
        }`}
      >
        确认派单
      </motion.button>
    </div>
  );
};
