# SwapSettings 組件使用指南

## 📦 組件概述

`SwapSettings` 是一個交易設置組件，提供滑點容忍度和交易截止時間的配置功能。

## 🎨 UI 結構

```
┌─────────────────────────────────────┐
│  [齒輪圖標按鈕]                       │  ← Trigger
└─────────────────────────────────────┘
              ↓ 點擊
┌─────────────────────────────────────┐
│  Transaction Settings               │  ← Popover
│                                     │
│  Slippage Tolerance                 │
│  ┌────┐ ┌────┐ ┌────┐              │
│  │Auto│ │0.5%│ │ 1% │              │
│  └────┘ └────┘ └────┘              │
│  ┌─────────────────┐                │
│  │ Custom      [%] │                │
│  └─────────────────┘                │
│                                     │
│  Transaction Deadline               │
│  ┌─────────────────────────┐        │
│  │ 20          [minutes]   │        │
│  └─────────────────────────┘        │
│                                     │
│  當前設置：滑點 0.5% · 截止 20 分鐘 │
└─────────────────────────────────────┘
```

## 🎯 主要功能

### 1. **滑點容忍度 (Slippage Tolerance)**

#### 快捷選項
- **Auto**: 自動滑點（默認 0.5%）
- **0.5%**: 低滑點，適合穩定幣交換
- **1%**: 中等滑點，適合一般代幣

#### 自定義輸入
- 範圍：0.1% - 50%
- 實時驗證
- 智能警告提示

#### 警告機制
```typescript
// 高滑點警告（> 5%）
⚠️ 高滑點可能導致不利的交易

// 低滑點警告（< 0.1%）
⚠️ 低滑點可能導致交易失敗
```

### 2. **交易截止時間 (Transaction Deadline)**

- 範圍：1 - 180 分鐘
- 默認：20 分鐘
- 實時提示說明

## 📝 代碼實現

### 組件結構

```typescript
export function SwapSettings() {
  const { swapSettings, setSwapSettings } = useSwapStore();
  const [customSlippage, setCustomSlippage] = useState('');
  const [isCustomSlippage, setIsCustomSlippage] = useState(false);

  // 預設選項
  const slippageOptions = [
    { label: 'Auto', value: 0.5 },
    { label: '0.5%', value: 0.5 },
    { label: '1%', value: 1.0 },
  ];

  // ... 處理邏輯
}
```

### 關鍵方法

#### 1. 處理預設滑點選擇
```typescript
const handleSlippageClick = (value: number, label: string) => {
  setSwapSettings({ slippage: value });
  setIsCustomSlippage(false);
  setCustomSlippage('');
};
```

#### 2. 處理自定義滑點輸入
```typescript
const handleCustomSlippageChange = (value: string) => {
  setCustomSlippage(value);
  const numValue = parseFloat(value);
  if (!isNaN(numValue) && numValue > 0 && numValue <= 50) {
    setSwapSettings({ slippage: numValue });
    setIsCustomSlippage(true);
  }
};
```

#### 3. 處理截止時間變更
```typescript
const handleDeadlineChange = (value: string) => {
  const numValue = parseInt(value);
  if (!isNaN(numValue) && numValue > 0) {
    setSwapSettings({ deadline: numValue });
  }
};
```

## 🔗 與 SwapCard 整合

### 在 SwapCard 中使用

```typescript
import { SwapSettings } from '@/components/features/Swap/SwapSettings';

export function SwapCard() {
  return (
    <div>
      {/* 標題和設置 */}
      <div className="flex items-center justify-between">
        <h2>交換代幣</h2>
        <SwapSettings />  {/* ← 設置按鈕 */}
      </div>
      
      {/* 其他內容 */}
    </div>
  );
}
```

## 🎨 樣式特點

### 1. **響應式設計**
- Popover 自動對齊（`align="end"`）
- 固定寬度 320px（`w-80`）
- 適配移動端和桌面端

### 2. **視覺反饋**
```typescript
// 選中狀態
variant={
  !isCustomSlippage && swapSettings.slippage === option.value
    ? 'default'    // 選中：深色背景
    : 'outline'    // 未選中：邊框樣式
}
```

### 3. **輸入框增強**
```typescript
// 百分號後綴
<span className="absolute right-3 top-1/2 -translate-y-1/2">
  %
</span>

// 分鐘後綴
<span className="absolute right-3 top-1/2 -translate-y-1/2">
  minutes
</span>
```

## 🔄 狀態管理流程

```
用戶點擊齒輪圖標
        ↓
Popover 打開
        ↓
用戶選擇滑點 1%
        ↓
調用 setSwapSettings({ slippage: 1.0 })
        ↓
useSwapStore 更新全局狀態
        ↓
所有依賴該狀態的組件重新渲染
        ↓
設置摘要顯示更新："滑點 1% · 截止 20 分鐘"
```

## 📊 狀態驗證

### 滑點驗證
```typescript
// 合法範圍
0.1% ≤ slippage ≤ 50%

// 警告觸發條件
slippage > 5%    // 高滑點警告
slippage < 0.1%  // 低滑點警告
```

### 截止時間驗證
```typescript
// 合法範圍
1 分鐘 ≤ deadline ≤ 180 分鐘

// 默認值
deadline = 20 分鐘
```

## 🎯 使用場景

### 場景 1：穩定幣交換
```typescript
// 用戶設置
slippage: 0.5%    // 低滑點
deadline: 20分鐘   // 標準時間

// 適用於：USDC ↔ USDT
```

### 場景 2：波動性代幣
```typescript
// 用戶設置
slippage: 1.0%    // 中等滑點
deadline: 30分鐘   // 較長時間

// 適用於：ETH ↔ 小市值代幣
```

### 場景 3：高波動市場
```typescript
// 用戶設置
slippage: 3.0%    // 高滑點（自定義）
deadline: 10分鐘   // 較短時間

// 適用於：快速變動的市場
```

## 🐛 錯誤處理

### 無效輸入處理
```typescript
// 非數字輸入
if (isNaN(numValue)) return; // 忽略

// 超出範圍
if (numValue > 50) return;   // 不更新
if (numValue <= 0) return;   // 不更新
```

### 邊界情況
```typescript
// 空字符串
customSlippage === '' // 不更新 store

// 小數點
'1.' // 允許輸入，但不更新 store 直到完整數字
```

## 🎨 UI/UX 增強

### 1. **即時反饋**
- 選中按鈕立即高亮
- 輸入框即時驗證
- 警告信息即時顯示

### 2. **狀態指示**
- 當前設置摘要
- 選中狀態視覺化
- 警告顏色編碼

### 3. **無障礙支持**
```typescript
// ARIA 標籤
aria-label="Transaction Settings"

// 語義化 HTML
<label>, <input>, <button>
```

## 📚 最佳實踐

### 1. **推薦設置**
```typescript
// 穩定幣
{ slippage: 0.5, deadline: 20 }

// 主流代幣
{ slippage: 1.0, deadline: 20 }

// 小市值代幣
{ slippage: 2.0, deadline: 30 }
```

### 2. **避免的設置**
```typescript
// ❌ 極低滑點
{ slippage: 0.01, deadline: 20 }  // 容易失敗

// ❌ 極高滑點
{ slippage: 10, deadline: 20 }     // MEV 風險

// ❌ 極短時間
{ slippage: 0.5, deadline: 1 }     // 容易超時
```

## 🔍 調試提示

### 使用 Redux DevTools
```typescript
// 查看 SwapStore
// 觀察 swapSettings 變化

// 示例輸出
{
  swapSettings: {
    slippage: 1.0,
    deadline: 20
  }
}
```

### Console 調試
```typescript
// 添加 console.log
const handleSlippageClick = (value: number) => {
  console.log('Setting slippage to:', value);
  setSwapSettings({ slippage: value });
};
```

## ✅ 功能清單

- ✅ Popover 觸發和內容
- ✅ 滑點快捷選項（Auto, 0.5%, 1%）
- ✅ 自定義滑點輸入
- ✅ 滑點警告提示
- ✅ 交易截止時間設置
- ✅ 設置摘要顯示
- ✅ 全局狀態同步
- ✅ 輸入驗證
- ✅ 響應式設計
- ✅ 無障礙支持

---

創建日期：2026-01-18
