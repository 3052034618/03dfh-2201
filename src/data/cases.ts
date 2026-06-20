import { Case } from '@/types';

export const CASES: Case[] = [
  {
    id: 'case-001',
    title: '午高峰基础演练',
    description: '适合新人熟悉派单流程，包含5个典型异常场景，难度适中，节奏平缓。',
    difficulty: 'easy',
    anomalyCount: 5,
    estimatedTime: 8,
    learningObjectives: [
      '掌握异常卡片的基本信息读取',
      '学会查看温度曲线和车辆位置',
      '理解四个派单对象的适用场景',
      '建立"先看详情再派单"的好习惯',
    ],
    anomalyIds: ['anom-001', 'anom-002', 'anom-003', 'anom-004', 'anom-005'],
  },
  {
    id: 'case-002',
    title: '疫苗运输专项',
    description: '专注于医药冷链场景，包含温度超标、设备故障等高风险异常，考验应急处置能力。',
    difficulty: 'medium',
    anomalyCount: 6,
    estimatedTime: 12,
    learningObjectives: [
      '掌握医药冷链的特殊处置要求',
      '学会判断温度异常的严重程度',
      '理解高价值货品的复核必要性',
      '熟悉设备故障的 escalation 流程',
    ],
    anomalyIds: ['anom-006', 'anom-007', 'anom-008', 'anom-009', 'anom-010', 'anom-011'],
  },
  {
    id: 'case-003',
    title: '晚高峰综合挑战',
    description: '高密度异常并发，涉及多品类货品和复杂场景，考验综合判断和时间管理能力。',
    difficulty: 'hard',
    anomalyCount: 8,
    estimatedTime: 15,
    learningObjectives: [
      '提升多任务并行处理能力',
      '掌握异常优先级排序方法',
      '理解线路偏离的处置流程',
      '建立完整的冷链异常处置思维框架',
    ],
    anomalyIds: ['anom-012', 'anom-013', 'anom-014', 'anom-015', 'anom-016', 'anom-017', 'anom-018', 'anom-019'],
  },
];

export const getCaseById = (id: string): Case | undefined => {
  return CASES.find((c) => c.id === id);
};
