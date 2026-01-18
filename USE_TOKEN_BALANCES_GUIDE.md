# useTokenBalances Hook 使用指南

## 📦 功能概述

`useTokenBalances` 是一個自定義 React Hook，用於獲取用戶的代幣餘額，包括原生 ETH 和所有 ERC20 代幣。

## 🎯 核心特性

- ✅ **批量查詢**：使用 Multicall 一次性獲取所有 ERC20 代幣餘額
- ✅ **自動格式化**：使用 `formatUnits` 將 BigInt 轉換為人類可讀的字符串
- ✅ **原生代幣支持**：分別處理 ETH（原生代幣）和 ERC20 代幣
- ✅ **未連接處理**：用戶未連接錢包時返回 "0" 餘額
- ✅ **錯誤處理**：完整的 loading 和 error 狀態
- ✅ **手動刷新**：提供 `refetch` 函數

## 📚 使用方法

### 基本用法

```typescript
import { useTokenBalances } from '@/hooks/logic/useTokenBalances';

function MyComponent() {
  const { data, isLoading, isError, refetch } = useTokenBalances();

  if (isLoading) return <div>Loading...</div>;
  if (isError) return <div>Error loading balances</div>;

  return (
    <div>
      {data.map((token) => (
        <div key={token.address}>
          {token.symbol}: {token.balance}
        </div>
      ))}
    </div>
  );
}
```

### 返回值結構

```typescript
{
  data: TokenWithBalance[],  // 代幣列表（帶餘額）
  isLoading: boolean,         // 加載狀態
  isError: boolean,           // 錯誤狀態
  refetch: () => Promise<void> // 手動刷新函數
}
```

### TokenWithBalance 接口

```typescript
interface TokenWithBalance {
  // Token 基礎屬性
  chainId: number;
  address: Address;
  symbol: string;
  name: string;
  decimals: number;
  logoURI: string;
  
  // 餘額屬性
  balance: string;      // 格式化後的餘額，如 "1.234567"
  balanceRaw?: bigint;  // 原始 BigInt 餘額，如 1234567000000000000n
}
```

## 💡 實際應用示例

### 示例 1：在 TokenListDrawer 中顯示餘額

```typescript
'use client';

import { useTokenBalances } from '@/hooks/logic/useTokenBalances';
import { TokenListDrawer } from '@/components/features/TokenListDrawer';

export function EnhancedTokenListDrawer() {
  const { data: tokensWithBalance, isLoading } = useTokenBalances();

  return (
    <div>
      {isLoading ? (
        <div>Loading balances...</div>
      ) : (
        tokensWithBalance.map((token) => (
          <div key={token.address}>
            <span>{token.symbol}</span>
            <span>{token.balance}</span> {/* 顯示實際餘額 */}
          </div>
        ))
      )}
    </div>
  );
}
```

### 示例 2：在 SwapCard 中顯示餘額

```typescript
'use client';

import { useTokenBalances } from '@/hooks/logic/useTokenBalances';
import { useSwapStore } from '@/store/useSwapStore';

export function SwapCard() {
  const { tokenIn, tokenOut } = useSwapStore();
  const { data: tokensWithBalance } = useTokenBalances();

  // 查找特定代幣的餘額
  const getTokenBalance = (address: string) => {
    const token = tokensWithBalance.find((t) => t.address === address);
    return token?.balance || '0';
  };

  return (
    <div>
      <div>
        <span>From: {tokenIn.symbol}</span>
        <span>Balance: {getTokenBalance(tokenIn.address)}</span>
      </div>
      <div>
        <span>To: {tokenOut?.symbol || 'Select'}</span>
        {tokenOut && (
          <span>Balance: {getTokenBalance(tokenOut.address)}</span>
        )}
      </div>
    </div>
  );
}
```

### 示例 3：格式化餘額顯示

```typescript
import { useTokenBalances } from '@/hooks/logic/useTokenBalances';

function TokenBalanceDisplay() {
  const { data } = useTokenBalances();

  // 格式化餘額（保留 4 位小數）
  const formatBalance = (balance: string) => {
    const num = parseFloat(balance);
    return num.toFixed(4);
  };

  return (
    <div>
      {data.map((token) => (
        <div key={token.address}>
          <img src={token.logoURI} alt={token.symbol} />
          <span>{token.symbol}</span>
          <span>{formatBalance(token.balance)}</span>
        </div>
      ))}
    </div>
  );
}
```

### 示例 4：手動刷新餘額

```typescript
import { useTokenBalances } from '@/hooks/logic/useTokenBalances';
import { Button } from '@/components/ui/button';

function BalanceWithRefresh() {
  const { data, isLoading, refetch } = useTokenBalances();

  return (
    <div>
      <Button onClick={refetch} disabled={isLoading}>
        {isLoading ? 'Refreshing...' : 'Refresh Balances'}
      </Button>
      
      {data.map((token) => (
        <div key={token.address}>
          {token.symbol}: {token.balance}
        </div>
      ))}
    </div>
  );
}
```

## 🔄 數據流程

### 1. 用戶連接錢包

```
用戶連接錢包
        ↓
useAccount 獲取 address
        ↓
並行執行兩個查詢：
  ├─ useBalance（獲取 ETH）
  └─ useReadContracts（獲取 ERC20）
        ↓
數據合併和格式化
        ↓
返回 TokenWithBalance[]
```

### 2. 用戶未連接錢包

```
用戶未連接
        ↓
isConnected = false
        ↓
直接返回所有代幣，餘額為 "0"
        ↓
不發起任何鏈上查詢
```

## 📊 實際數據示例

### 用戶連接錢包後

```typescript
data: [
  {
    symbol: 'ETH',
    name: 'Ether',
    address: '0x0000000000000000000000000000000000000000',
    decimals: 18,
    balance: '1.234567890123456789',  // 格式化後
    balanceRaw: 1234567890123456789n,   // 原始值
    // ... 其他屬性
  },
  {
    symbol: 'WETH',
    name: 'Wrapped Ether',
    address: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
    decimals: 18,
    balance: '0.5',
    balanceRaw: 500000000000000000n,
    // ... 其他屬性
  },
  {
    symbol: 'USDC',
    name: 'USD Coin',
    address: '0xA0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
    decimals: 6,
    balance: '1000.0',
    balanceRaw: 1000000000n,
    // ... 其他屬性
  },
  // ... 其他代幣
]
```

### 用戶未連接錢包

```typescript
data: [
  {
    symbol: 'ETH',
    balance: '0',
    balanceRaw: 0n,
    // ... 其他屬性
  },
  {
    symbol: 'WETH',
    balance: '0',
    balanceRaw: 0n,
    // ... 其他屬性
  },
  // ... 所有代幣餘額都為 "0"
]
```

## 🎯 技術細節

### 1. Multicall 批量查詢

```typescript
useReadContracts({
  contracts: [
    {
      address: '0xWETH...',
      abi: erc20Abi,
      functionName: 'balanceOf',
      args: [userAddress],
    },
    {
      address: '0xUSDC...',
      abi: erc20Abi,
      functionName: 'balanceOf',
      args: [userAddress],
    },
    // ... 更多代幣
  ],
})
```

**優勢：**
- 一次 RPC 調用獲取所有餘額
- 大幅降低網絡請求次數
- 提高性能和用戶體驗

### 2. 格式化處理

```typescript
// BigInt → 人類可讀字符串
formatUnits(1234567890123456789n, 18)
// 結果："1.234567890123456789"

formatUnits(1000000000n, 6)
// 結果："1000.0"
```

### 3. 條件查詢

```typescript
query: {
  enabled: isConnected && !!address,
}
```

只有在用戶連接錢包時才執行查詢，節省資源。

## ⚠️ 注意事項

### 1. **ETH 的特殊處理**

ETH 不是 ERC20 代幣，所以使用 `useBalance` 而不是 `balanceOf`：

```typescript
// ✅ ETH
useBalance({ address })

// ✅ ERC20
useReadContracts({
  functionName: 'balanceOf',
  args: [address]
})
```

### 2. **數據順序**

返回的數據保證 ETH 在第一個位置：

```typescript
data[0] // 總是 ETH
data[1] // WETH
data[2] // USDC
// ... 其他代幣
```

### 3. **精度處理**

餘額是字符串，可能包含很多小數位：

```typescript
balance: "1.234567890123456789"

// 顯示時建議格式化
parseFloat(balance).toFixed(4)  // "1.2346"
```

### 4. **性能優化**

使用 `useMemo` 緩存計算：

```typescript
const erc20Tokens = useMemo(
  () => DEFAULT_TOKENS.filter((token) => token.symbol !== 'ETH'),
  []
);
```

## 🔧 故障排查

### 問題 1：餘額顯示為 "0"

**可能原因：**
- 用戶未連接錢包
- 錢包確實沒有該代幣
- RPC 節點問題

**檢查：**
```typescript
const { isConnected } = useAccount();
console.log('Connected:', isConnected);
console.log('Address:', address);
```

### 問題 2：Loading 狀態一直為 true

**可能原因：**
- 網絡問題
- RPC 節點不可用

**檢查：**
```typescript
const { isError, error } = useTokenBalances();
console.log('Error:', error);
```

### 問題 3：某些代幣餘額不正確

**可能原因：**
- 代幣地址錯誤
- decimals 配置錯誤

**檢查：**
```typescript
console.log('Token:', token);
console.log('Balance Raw:', token.balanceRaw);
console.log('Decimals:', token.decimals);
```

## 🎨 最佳實踐

### 1. 加載狀態

```typescript
const { data, isLoading } = useTokenBalances();

if (isLoading) {
  return <Skeleton />;  // 顯示骨架屏
}
```

### 2. 錯誤處理

```typescript
const { isError } = useTokenBalances();

if (isError) {
  return (
    <div>
      <p>Failed to load balances</p>
      <Button onClick={refetch}>Retry</Button>
    </div>
  );
}
```

### 3. 數值顯示

```typescript
// 大於 0.0001 顯示正常，否則顯示 "< 0.0001"
const displayBalance = (balance: string) => {
  const num = parseFloat(balance);
  if (num === 0) return '0';
  if (num < 0.0001) return '< 0.0001';
  return num.toFixed(4);
};
```

### 4. 交易後刷新

```typescript
const { refetch } = useTokenBalances();

const handleSwap = async () => {
  // 執行交易
  await executeSwap();
  
  // 刷新餘額
  await refetch();
};
```

## 📝 類型定義

```typescript
// Hook 返回類型
interface UseTokenBalancesReturn {
  data: TokenWithBalance[];
  isLoading: boolean;
  isError: boolean;
  refetch: () => Promise<void>;
}

// 帶餘額的代幣類型
interface TokenWithBalance extends Token {
  balance: string;
  balanceRaw?: bigint;
}
```

---

創建日期：2026-01-18
