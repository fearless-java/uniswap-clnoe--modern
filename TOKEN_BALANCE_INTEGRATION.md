# TokenListDrawer 余额集成修改总结

## 🎯 修改目标

让 `TokenListDrawer` 组件显示真实的代币余额，实现完整的多链自动切换逻辑。

## 🔄 修改前 vs 修改后

### ❌ 修改前的问题

```typescript
// TokenListDrawer.tsx (旧版本)

// 1. 只获取代币列表，没有余额
const tokens = chainId ? getTokensByChain(chainId) : [];

// 2. 硬编码的余额显示
<div className="text-sm text-muted-foreground">0.00</div>

// 问题：
// ❌ 所有代币都显示 0.00
// ❌ useTokenBalances Hook 没有被使用
// ❌ 不会查询真实余额
```

### ✅ 修改后的实现

```typescript
// TokenListDrawer.tsx (新版本)

// 1. 使用 useTokenBalances Hook 获取带余额的代币列表
const { data: tokensWithBalance, isLoading } = useTokenBalances();

// 2. 显示真实余额
<div className="text-sm font-medium text-foreground">
  {formatBalance(token.balance)}  // 真实余额！
</div>

// 优势：
// ✅ 显示真实余额
// ✅ 自动响应链切换
// ✅ 支持加载状态
// ✅ 智能余额格式化
```

## 📊 核心修改

### 1. **导入变更**

```typescript
// ❌ 旧的导入
import { getTokensByChain, type Token } from '@/constants/tokens';

// ✅ 新的导入
import { type Token } from '@/constants/tokens';
import { useTokenBalances, type TokenWithBalance } from '@/hooks/logic/useTokenBalances';
```

### 2. **数据获取方式**

```typescript
// ❌ 旧方式：只获取代币列表（无余额）
const tokens = chainId ? getTokensByChain(chainId) : [];

// ✅ 新方式：获取带余额的代币列表
const { data: tokensWithBalance, isLoading } = useTokenBalances();
```

### 3. **余额格式化函数（新增）**

```typescript
// 智能格式化余额显示
const formatBalance = (balance: string): string => {
  const num = parseFloat(balance);
  if (num === 0) return '0.00';           // 0
  if (num < 0.0001) return '< 0.0001';    // 极小值
  if (num < 1) return num.toFixed(4);     // 0.0001 - 0.9999
  if (num < 1000) return num.toFixed(2);  // 1.00 - 999.99
  if (num < 1000000) return num.toFixed(0); // 1000 - 999999
  return (num / 1000000).toFixed(2) + 'M'; // 1.00M+
};
```

**示例输出：**
- `0.00045123` → `0.0005`
- `1.234567` → `1.23`
- `123.456` → `123.46`
- `12345` → `12345`
- `1234567` → `1.23M`

### 4. **UI 状态处理**

```typescript
// ✅ 完整的状态处理
{!isConnected ? (
  // 未连接钱包
  <div>請先連接錢包</div>
) : isLoading ? (
  // 加载中
  <div>載入代幣列表中...</div>
) : tokensWithBalance.length > 0 ? (
  // 显示代币列表（带余额）
  tokensWithBalance.map(token => <TokenItem token={token} />)
) : (
  // 空状态
  <div>當前鏈沒有可用的代幣</div>
)}
```

## 🚀 完整的数据流

### 用户切换到 Polygon (chainId = 137)

```
步骤 1: 用户在钱包切换网络
  ↓
步骤 2: useAccount Hook 检测到 chainId = 137
  ↓
步骤 3: useTokenBalances 自动触发
  ├─ getTokensByChain(137) 生成代币列表
  │  └─ [MATIC, USDC, USDT, WETH, ...]
  ├─ useBalance 查询 MATIC 余额
  │  └─ 50.0 MATIC
  └─ useReadContracts 批量查询 ERC20 余额
     ├─ USDC: 200.0
     ├─ USDT: 100.0
     └─ WETH: 0.5
  ↓
步骤 4: TokenListDrawer 接收带余额的数据
  ↓
步骤 5: 前端显示
  ├─ MATIC     50.00
  ├─ USDC      200.00
  ├─ USDT      100.00
  └─ WETH      0.50
```

## 🔍 代码对比

### TokenItem 组件

#### 修改前
```typescript
interface TokenItemProps {
  token: Token;  // ❌ 没有余额字段
  onSelect?: (token: Token) => void;
}

function TokenItem({ token, onSelect }: TokenItemProps) {
  return (
    <button>
      {/* ... */}
      <div className="text-sm text-muted-foreground">
        0.00  {/* ❌ 硬编码 */}
      </div>
    </button>
  );
}
```

#### 修改后
```typescript
interface TokenItemProps {
  token: TokenWithBalance;  // ✅ 包含 balance 字段
  onSelect?: (token: Token) => void;
}

function TokenItem({ token, onSelect }: TokenItemProps) {
  // ✅ 智能格式化函数
  const formatBalance = (balance: string): string => {
    // ... 格式化逻辑
  };

  return (
    <button>
      {/* ... */}
      <div className="text-sm font-medium text-foreground">
        {formatBalance(token.balance)}  {/* ✅ 真实余额 */}
      </div>
    </button>
  );
}
```

### TokenListDrawer 组件

#### 修改前
```typescript
export function TokenListDrawer() {
  const { chainId } = useAccount();
  
  // ❌ 只获取代币列表
  const tokens = chainId ? getTokensByChain(chainId) : [];

  return (
    <Dialog>
      {tokens.length > 0 ? (
        tokens.map(token => (
          <TokenItem token={token} />  // ❌ 没有余额
        ))
      ) : (
        <div>請先連接錢包</div>
      )}
    </Dialog>
  );
}
```

#### 修改后
```typescript
export function TokenListDrawer() {
  const { isConnected } = useAccount();
  
  // ✅ 获取带余额的代币列表
  const { data: tokensWithBalance, isLoading } = useTokenBalances();

  return (
    <Dialog>
      {!isConnected ? (
        <div>請先連接錢包</div>
      ) : isLoading ? (
        <div>載入代幣列表中...</div>  // ✅ 加载状态
      ) : tokensWithBalance.length > 0 ? (
        tokensWithBalance.map(token => (
          <TokenItem token={token} />  // ✅ 带余额
        ))
      ) : (
        <div>當前鏈沒有可用的代幣</div>
      )}
    </Dialog>
  );
}
```

## 🌟 新增功能

### 1. **真实余额显示**
- ✅ MATIC/ETH 等原生代币通过 `useBalance` 查询
- ✅ USDC/USDT 等 ERC20 代币通过 `useReadContracts` (Multicall) 批量查询
- ✅ 自动格式化显示

### 2. **智能余额格式化**
- `0` → `0.00`
- `0.00001234` → `< 0.0001`
- `0.1234` → `0.1234`
- `12.3456` → `12.35`
- `12345` → `12345`
- `1234567` → `1.23M`

### 3. **完整的 UI 状态**
- ✅ 未连接钱包状态
- ✅ 加载中状态
- ✅ 空状态（无代币）
- ✅ 正常显示状态（带余额）

### 4. **自动响应链切换**
```typescript
// 用户操作：Mainnet → Polygon
// 
// 自动发生：
// 1. useAccount 检测到 chainId 变化
// 2. useTokenBalances 重新查询
// 3. UI 自动更新显示新链的代币和余额
// 
// 无需手动刷新！
```

## ✅ 测试场景

### 场景 1：用户在 Mainnet

```
钱包连接: 0x1234...5678
链: Ethereum Mainnet (1)

显示:
┌─────────────────────────────┐
│ ETH          1.2345         │
│ WETH         0.5000         │
│ USDC         100.00         │
│ USDT         50.00          │
│ UNI          25.50          │
│ ...                         │
└─────────────────────────────┘
```

### 场景 2：切换到 Polygon

```
用户操作: 在钱包切换到 Polygon

自动变化:
┌─────────────────────────────┐
│ MATIC        50.00          │
│ WMATIC       10.00          │
│ USDC         200.00         │
│ USDT         100.00         │
│ ...                         │
└─────────────────────────────┘
```

### 场景 3：未连接钱包

```
状态: 未连接

显示:
┌─────────────────────────────┐
│     請先連接錢包             │
└─────────────────────────────┘
```

### 场景 4：加载中

```
状态: 正在查询余额

显示:
┌─────────────────────────────┐
│   載入代幣列表中...          │
└─────────────────────────────┘
```

## 🎯 技术亮点

### 1. **响应式设计**
```typescript
// useTokenBalances 使用 useMemo 和依赖追踪
const currentTokens = useMemo(
  () => (chainId ? getTokensByChain(chainId) : []),
  [chainId]  // chainId 变化时自动重新生成
);
```

### 2. **性能优化**
```typescript
// Multicall：一次调用查询多个代币余额
useReadContracts({
  contracts: erc20Tokens.map(token => ({
    address: token.address,
    functionName: 'balanceOf',
    chainId: chainId,
  })),
});

// 而不是：
// for (const token of tokens) {
//   await contract.balanceOf(address);  // ❌ N 次调用
// }
```

### 3. **类型安全**
```typescript
// ✅ TokenWithBalance 扩展 Token 接口
export interface TokenWithBalance extends Token {
  balance: string;
  balanceRaw?: bigint;
}

// 编译时类型检查
const token: TokenWithBalance = {
  ...baseToken,
  balance: '123.45',  // ✅ 必须有 balance
};
```

### 4. **错误处理**
```typescript
// ✅ 处理查询失败
if (balanceResult?.status === 'success' && balanceResult.result) {
  balance = formatUnits(balanceRaw, token.decimals);
} else {
  balance = '0';  // 失败时显示 0
}
```

## 📋 修改清单

- ✅ 导入 `useTokenBalances` 和 `TokenWithBalance`
- ✅ 使用 `useTokenBalances()` 替代 `getTokensByChain()`
- ✅ 添加 `formatBalance()` 余额格式化函数
- ✅ 更新 `TokenItem` 组件接受 `TokenWithBalance` 类型
- ✅ 显示真实余额 `token.balance` 而不是硬编码 `0.00`
- ✅ 添加加载状态 `isLoading`
- ✅ 改进 UI 状态处理（4 种状态）
- ✅ 添加详细注释说明数据流
- ✅ 没有 TypeScript 或 Linter 错误

## 🎉 总结

**修改前：**
- ❌ 所有代币显示 `0.00`
- ❌ 不会查询真实余额
- ❌ `useTokenBalances` Hook 没有被使用

**修改后：**
- ✅ 显示真实余额（原生币 + ERC20）
- ✅ 自动响应链切换
- ✅ 智能余额格式化
- ✅ 完整的 UI 状态处理
- ✅ Multicall 性能优化
- ✅ 类型安全

**现在的完整流程：**
```
用户切换链 → Hook 检测变化 → 自动查询余额 → UI 自动更新
```

**涉及的文件：**
- `src/components/features/TokenListDrawer.tsx` ✅ 已修改
- `src/hooks/logic/useTokenBalances.ts` ✅ 已存在（无需修改）
- `src/constants/tokens.ts` ✅ 已存在（无需修改）

---

修改完成日期：2026-01-18  
版本：4.0 (Balance Integration)
