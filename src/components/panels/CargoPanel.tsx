import { Package, TrendingUp, Thermometer, Star } from 'lucide-react';
import { CargoInfo } from '@/types';

interface CargoPanelProps {
  data: CargoInfo;
}

export const CargoPanel = ({ data }: CargoPanelProps) => {
  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'A':
        return 'bg-purple-500';
      case 'B':
        return 'bg-blue-500';
      case 'C':
        return 'bg-slate-500';
      default:
        return 'bg-slate-500';
    }
  };

  const getGradeLabel = (grade: string) => {
    switch (grade) {
      case 'A':
        return 'A级 - 高价值/敏感';
      case 'B':
        return 'B级 - 普通价值';
      case 'C':
        return 'C级 - 低价值';
      default:
        return `${grade}级`;
    }
  };

  return (
    <div className="bg-slate-800/50 rounded-lg p-4">
      <h3 className="text-white font-medium mb-3 flex items-center gap-2">
        <Package size={18} className="text-green-400" />
        货品信息
      </h3>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-slate-400 text-sm">货品类型</span>
          <span className="text-white font-medium">{data.type}</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-slate-400 text-sm">货品等级</span>
          <div className="flex items-center gap-2">
            <span className={`px-2 py-0.5 rounded text-xs text-white ${getGradeColor(data.grade)}`}>
              {getGradeLabel(data.grade)}
            </span>
            {data.grade === 'A' && <Star size={14} className="text-yellow-400 fill-yellow-400" />}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-slate-400 text-sm">货值</span>
          <span className="text-white font-medium">
            <TrendingUp size={14} className="inline mr-1 text-green-400" />
            {data.value} 万元
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-slate-400 text-sm">数量</span>
          <span className="text-white">{data.quantity} 件</span>
        </div>

        <div className="bg-slate-900/50 rounded-lg p-3 mt-4">
          <div className="flex items-center gap-2 mb-2">
            <Thermometer size={16} className="text-blue-400" />
            <span className="text-sm text-slate-300">温度要求</span>
          </div>
          <div className="text-center">
            <span className="text-2xl font-bold text-white">
              {data.temperatureRequirement.min}℃ ~ {data.temperatureRequirement.max}℃
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
