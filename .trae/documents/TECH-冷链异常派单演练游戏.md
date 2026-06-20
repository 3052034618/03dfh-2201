## 1. 架构设计

本项目为纯前端单页应用，无需后端服务，所有数据采用Mock方式内置。架构分层清晰，便于维护和扩展。

```mermaid
graph TD
    A["用户界面层 (React Components)"] --> B["状态管理层 (React Hooks + Context)"]
    B --> C["业务逻辑层 (Game Engine)"]
    C --> D["数据层 (Mock Data)"]
    D --> E["案例数据 (cases.js)"]
    D --> F["异常卡片数据 (anomalies.js)"]
    D --> G["评分规则数据 (scoring.js)"]
    
    A --> H["UI组件库"]
    H --> H1["异常卡片组件"]
    H --> H2["温度曲线组件 (Chart.js)"]
    H --> H3["地图位置组件"]
    H --> H4["派单选择组件"]
    H --> H5["评分展示组件"]
```

## 2. 技术描述

- **前端框架**：React@18 + TypeScript
- **构建工具**：Vite@5
- **样式方案**：TailwindCSS@3
- **图表库**：Chart.js + react-chartjs-2
- **路由**：React Router DOM@6
- **状态管理**：React Context + useReducer
- **图标**：Font Awesome React
- **动画**：Framer Motion
- **后端**：无，纯前端应用
- **数据库**：无，所有数据内置为JSON格式

## 3. 路由定义

| 路由 | 页面 | 功能说明 |
|------|------|----------|
| `/` | 案例选择页面 | 首页，展示演练案例列表 |
| `/game/:caseId` | 派单操作界面 | 核心游戏界面，处理异常派单 |
| `/review/:caseId` | 复盘评分页面 | 展示评分结果和知识讲解 |

## 4. 数据模型

### 4.1 实体关系图

```mermaid
erDiagram
    CASE ||--o{ ANOMALY : contains
    ANOMALY ||--|| TEMPERATURE_DATA : has
    ANOMALY ||--|| LOCATION_DATA : has
    ANOMALY ||--|| CARGO_INFO : has
    ANOMALY ||--|| CORRECT_ACTION : has
    ANOMALY ||--|| EXPLANATION : has
    PLAYER_ACTION ||--|| ANOMALY : references
    SCORE ||--o{ PLAYER_ACTION : aggregates
```

### 4.2 数据类型定义

```typescript
// 案例数据
interface Case {
  id: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  anomalyCount: number;
  estimatedTime: number; // 分钟
  learningObjectives: string[];
  anomalyIds: string[];
}

// 异常卡片数据
interface Anomaly {
  id: string;
  caseId: string;
  title: string;
  briefDescription: string; // 卡片显示的简要信息
  urgency: 'low' | 'medium' | 'high';
  timeLimit: number; // 处理时限（秒）
  displayDelay: number; // 出现延迟（秒）
  
  // 详细信息（需要点击查看）
  temperatureData: TemperatureData;
  locationData: LocationData;
  cargoInfo: CargoInfo;
  
  // 正确答案
  correctAction: CorrectAction;
  
  // 知识讲解
  explanation: Explanation;
}

// 温度数据
interface TemperatureData {
  currentTemp: number;
  threshold: number;
  duration: number; // 持续时间（分钟）
  history: { time: string; temp: number }[]; // 最近30分钟数据
  trend: 'rising' | 'stable' | 'falling';
}

// 位置数据
interface LocationData {
  currentLocation: string;
  destination: string;
  routeDeviation: number; // 偏离距离（公里）
  estimatedArrival: string;
  vehicleId: string;
  driverName: string;
}

// 货品信息
interface CargoInfo {
  type: string;
  grade: 'A' | 'B' | 'C'; // 货品等级
  value: number; // 货值（万元）
  quantity: number;
  temperatureRequirement: { min: number; max: number };
}

// 正确处置动作
interface CorrectAction {
  primaryTarget: 'driver' | 'maintenance' | 'backup' | 'qa'; // 派单对象
  requireReview: boolean; // 是否需要复核
  reviewType?: 'phone' | 'onsite'; // 复核类型
  priority: 'immediate' | 'normal' | 'low';
}

// 知识讲解
interface Explanation {
  whyCorrect: string; // 为什么正确
  commonMistakes: string[]; // 常见错误
  standardProcedure: string; // 标准处置流程
  keyLearning: string; // 核心知识点
}

// 玩家操作记录
interface PlayerAction {
  anomalyId: string;
  selectedTarget: string;
  addedReview: boolean;
  reviewType?: string;
  responseTime: number; // 响应时间（秒）
  isCorrect: boolean;
  timestamp: number;
}

// 评分结果
interface Score {
  totalScore: number;
  speedScore: number;
  accuracyScore: number;
  normativityScore: number;
  correctCount: number;
  totalCount: number;
  actions: PlayerAction[];
}

// 游戏状态
interface GameState {
  currentCase: Case | null;
  anomalies: Anomaly[];
  currentAnomalyIndex: number;
  activeAnomalies: Anomaly[];
  playerActions: PlayerAction[];
  startTime: number;
  currentTime: number;
  status: 'idle' | 'playing' | 'paused' | 'finished';
}
```

### 4.3 评分规则

| 评分项 | 权重 | 计算方式 |
|--------|------|----------|
| 响应速度 | 30% | 根据响应时间计算，越快得分越高 |
| 决策正确性 | 50% | 派单对象正确得满分，错误得0分 |
| 操作规范性 | 20% | 正确追加复核步骤得分，遗漏扣分 |

**详细评分公式**：
- 响应速度得分 = 30 × (1 - 响应时间 / 时限)，最低0分
- 决策正确性得分 = 50 × 正确数 / 总数
- 操作规范性得分 = 20 × 规范操作数 / 总数
- 总分 = 响应速度 + 决策正确性 + 操作规范性

## 5. 目录结构

```
src/
├── components/          # UI组件
│   ├── layout/         # 布局组件
│   ├── cards/          # 异常卡片组件
│   ├── charts/         # 图表组件（温度曲线）
│   ├── forms/          # 表单组件（派单选择）
│   └── review/         # 复盘相关组件
├── pages/              # 页面组件
│   ├── CaseSelection.tsx
│   ├── GameBoard.tsx
│   └── ReviewPage.tsx
├── data/               # Mock数据
│   ├── cases.ts
│   ├── anomalies.ts
│   └── scoringRules.ts
├── hooks/              # 自定义Hooks
│   ├── useGameEngine.ts
│   ├── useTimer.ts
│   └── useScoring.ts
├── context/            # Context
│   └── GameContext.tsx
├── types/              # TypeScript类型定义
│   └── index.ts
├── utils/              # 工具函数
│   ├── scoring.ts
│   └── formatters.ts
├── App.tsx
├── main.tsx
└── index.css
```
