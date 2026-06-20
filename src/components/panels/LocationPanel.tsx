import { MapPin, Navigation, Clock, Car, User } from 'lucide-react';
import { LocationData } from '@/types';

interface LocationPanelProps {
  data: LocationData;
}

export const LocationPanel = ({ data }: LocationPanelProps) => {
  return (
    <div className="bg-slate-800/50 rounded-lg p-4">
      <h3 className="text-white font-medium mb-3 flex items-center gap-2">
        <Navigation size={18} className="text-blue-400" />
        车辆位置
      </h3>
      
      <div className="space-y-3">
        <div className="flex items-start gap-3">
          <MapPin size={16} className="text-red-400 mt-0.5 flex-shrink-0" />
          <div>
            <div className="text-xs text-slate-400">当前位置</div>
            <div className="text-white text-sm">{data.currentLocation}</div>
          </div>
        </div>
        
        <div className="flex items-start gap-3">
          <MapPin size={16} className="text-green-400 mt-0.5 flex-shrink-0" />
          <div>
            <div className="text-xs text-slate-400">目的地</div>
            <div className="text-white text-sm">{data.destination}</div>
          </div>
        </div>

        <div className="flex items-center gap-4 pt-2 border-t border-slate-700">
          <div className="flex items-center gap-2">
            <Car size={14} className="text-slate-400" />
            <span className="text-sm text-white">{data.vehicleId}</span>
          </div>
          <div className="flex items-center gap-2">
            <User size={14} className="text-slate-400" />
            <span className="text-sm text-white">{data.driverName}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock size={14} className="text-slate-400" />
            <span className="text-sm text-white">预计 {data.estimatedArrival}</span>
          </div>
        </div>

        {data.routeDeviation > 0 && (
          <div className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-3">
            <div className="flex items-center gap-2 text-orange-400">
              <Navigation size={16} />
              <span className="text-sm font-medium">
                线路偏离 {data.routeDeviation.toFixed(1)} 公里
              </span>
            </div>
          </div>
        )}

        <div className="h-32 bg-slate-900 rounded-lg flex items-center justify-center border border-slate-700">
          <div className="text-center">
            <Navigation size={32} className="text-blue-400 mx-auto mb-2" />
            <span className="text-xs text-slate-500">地图示意</span>
          </div>
        </div>
      </div>
    </div>
  );
};
