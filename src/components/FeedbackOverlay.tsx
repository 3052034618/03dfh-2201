import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle } from 'lucide-react';

interface FeedbackOverlayProps {
  show: boolean;
  isCorrect: boolean;
  onClose: () => void;
  message?: string;
}

export const FeedbackOverlay = ({
  show,
  isCorrect,
  onClose,
  message,
}: FeedbackOverlayProps) => {
  useEffect(() => {
    if (show) {
      const timer = setTimeout(() => {
        onClose();
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [show, onClose]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.5, opacity: 0 }}
            className="text-center"
          >
            <motion.div
              animate={
                isCorrect
                  ? {
                      scale: [1, 1.2, 1],
                      rotate: [0, -10, 10, -10, 0],
                    }
                  : {
                      x: [0, -20, 20, -20, 0],
                    }
              }
              transition={{ duration: 0.5 }}
            >
              {isCorrect ? (
                <CheckCircle size={120} className="text-green-500 mx-auto mb-4" />
              ) : (
                <XCircle size={120} className="text-red-500 mx-auto mb-4" />
              )}
            </motion.div>
            <motion.h2
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className={`text-3xl font-bold mb-2 ${
                isCorrect ? 'text-green-400' : 'text-red-400'
              }`}
            >
              {isCorrect ? '处置正确！' : '处置有误'}
            </motion.h2>
            {message && (
              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-slate-300 text-lg"
              >
                {message}
              </motion.p>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
