import { useRef } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { TemperatureData } from '@/types';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface TemperatureChartProps {
  data: TemperatureData;
}

export const TemperatureChart = ({ data }: TemperatureChartProps) => {
  const chartRef = useRef<ChartJS<'line'>>(null);

  const labels = data.history.map((d) => d.time);
  const temps = data.history.map((d) => d.temp);
  const threshold = data.threshold;

  const chartData = {
    labels,
    datasets: [
      {
        label: '温度 (℃)',
        data: temps,
        borderColor: '#1E88E5',
        backgroundColor: 'rgba(30, 136, 229, 0.1)',
        fill: true,
        tension: 0.3,
        pointRadius: 3,
        pointHoverRadius: 5,
      },
      {
        label: `阈值 (${threshold}℃)`,
        data: Array(labels.length).fill(threshold),
        borderColor: '#D50000',
        borderDash: [5, 5],
        borderWidth: 2,
        pointRadius: 0,
        fill: false,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top' as const,
        labels: {
          color: '#90A4AE',
          font: {
            size: 12,
          },
        },
      },
      tooltip: {
        backgroundColor: 'rgba(38, 50, 56, 0.95)',
        titleColor: '#fff',
        bodyColor: '#90A4AE',
        borderColor: '#37474F',
        borderWidth: 1,
        padding: 12,
        callbacks: {
          label: (context: { parsed: { y: number } }) => {
            return `温度: ${context.parsed.y.toFixed(1)}℃`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(144, 164, 174, 0.1)',
        },
        ticks: {
          color: '#90A4AE',
          font: {
            size: 10,
          },
          maxRotation: 45,
          minRotation: 45,
        },
      },
      y: {
        grid: {
          color: 'rgba(144, 164, 174, 0.1)',
        },
        ticks: {
          color: '#90A4AE',
          font: {
            size: 11,
          },
          callback: (value: string | number) => `${value}℃`,
        },
      },
    },
    interaction: {
      intersect: false,
      mode: 'index' as const,
    },
  };

  const getTrendIcon = () => {
    switch (data.trend) {
      case 'rising':
        return '↑ 上升';
      case 'falling':
        return '↓ 下降';
      default:
        return '→ 稳定';
    }
  };

  const getTrendColor = () => {
    switch (data.trend) {
      case 'rising':
        return 'text-red-400';
      case 'falling':
        return 'text-green-400';
      default:
        return 'text-blue-400';
    }
  };

  return (
    <div className="bg-slate-800/50 rounded-lg p-4">
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center gap-3">
          <span className="text-white font-medium">温度曲线</span>
          <span className={`text-sm ${getTrendColor()}`}>
            {getTrendIcon()}
          </span>
        </div>
        <div className="text-sm">
          <span className="text-slate-400">当前：</span>
          <span
            className={`font-bold ${
              data.currentTemp > data.threshold ? 'text-red-400' : 'text-green-400'
            }`}
          >
            {data.currentTemp.toFixed(1)}℃
          </span>
          <span className="text-slate-400 ml-2">阈值：{data.threshold}℃</span>
        </div>
      </div>
      <div className="h-48">
        <Line ref={chartRef} data={chartData} options={options} />
      </div>
      {data.duration > 0 && (
        <div className="mt-2 text-sm text-orange-400">
          ⚠️ 已超标 {data.duration} 分钟
        </div>
      )}
    </div>
  );
};
