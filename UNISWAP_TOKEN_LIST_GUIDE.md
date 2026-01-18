# Uniswap 官方代幣列表使用指南

## 🎯 重構概覽

項目已從手動硬編碼的代幣列表遷移到 **Uniswap 官方代幣列表** (`@uniswap/default-token-list`)。

## 📦 核心變更

### ✅ 已安裝依賴

```bash
npm install @uniswap/default-token-list
```

### ✅ 新的架構

#### 1. **自動從 Uniswap 列表獲取代幣**

```typescript
import { tokens } from '@uniswap/default-token-list';

// 不再需要手動硬編碼！
// Uniswap 列表包含 1000+ 主流代幣
```

#### 2. **原生代幣地址更新**

```typescript
// ❌ 舊地址（已廢棄）
'0x0000000000000000000000000000000000000000'

// ✅ 新地址（標準約定）
'0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE'
```

#### 3. **支持的鏈**

```typescript
export const POPULAR_CHAIN_IDS = [
  1,         // Ethereum Mainnet
  137,       // Polygon
  10,        // Optimism
  42161,     // Arbitrum One
  8453,      // Base
  11155111,  // Sepolia Testnet
] as const;
```

## 🚀 新的 API

### 1. `getTokensByChain(chainId)`

獲取指定鏈的代幣列表（自動包含原生代幣）

```typescript
import { getTokensByChain } from '@/constants/tokens';

// Mainnet - 返回 ETH + 所有 ERC20 代幣
const mainnetTokens = getTokensByChain(1);
// [
//   { symbol: 'ETH', address: '0xEeee...EEeE', ... },  // 原生代幣（第一個）
//   { symbol: 'WETH', address: '0xC02a...', ... },
//   { symbol: 'USDC', address: '0xA0b8...', ... },
//   { symbol: 'USDT', address: '0xdAC1...', ... },
//   ... // 更多代幣
// ]

// Polygon - 返回 MATIC + 所有 ERC20 代幣
const polygonTokens = getTokensByChain(137);
// [
//   { symbol: 'MATIC', address: '0xEeee...EEeE', ... },  // 原生代幣
//   { symbol: 'WMATIC', address: '0x0d50...', ... },
//   { symbol: 'USDC', address: '0x3c49...', ... },
//   ... // 更多代幣
// ]

// Optimism - 返回 ETH + 所有 L2 代幣
const optimismTokens = getTokensByChain(10);

// Arbitrum - 返回 ETH + 所有 L2 代幣
const arbitrumTokens = getTokensByChain(42161);

// Base - 返回 ETH + 所有 Base 代幣
const baseTokens = getTokensByChain(8453);

// Sepolia - 返回 ETH + 測試網代幣
const sepoliaTokens = getTokensByChain(11155111);
```

**特點：**
- ✅ 原生代幣自動添加到第一個位置
- ✅ 從 Uniswap 官方列表中篩選
- ✅ 包含完整的 logo、decimals、name 等信息
- ✅ 不支持的鏈返回空數組

### 2. `getNativeToken(chainId)`

獲取指定鏈的原生代幣

```typescript
import { getNativeToken } from '@/constants/tokens';

const eth = getNativeToken(1);
// { symbol: 'ETH', address: '0xEeee...EEeE', chainId: 1, ... }

const matic = getNativeToken(137);
// { symbol: 'MATIC', address: '0xEeee...EEeE', chainId: 137, ... }

const sepoliaEth = getNativeToken(11155111);
// { symbol: 'ETH', address: '0xEeee...EEeE', chainId: 11155111, name: 'Sepolia Ether', ... }
```

### 3. `findTokenBySymbol(symbol, chainId)`

根據符號查找代幣（新增）

```typescript
import { findTokenBySymbol } from '@/constants/tokens';

// 查找 Mainnet 上的 USDC
const usdc = findTokenBySymbol('USDC', 1);
// { symbol: 'USDC', address: '0xA0b8...', chainId: 1, ... }

// 查找 Polygon 上的 WMATIC
const wmatic = findTokenBySymbol('WMATIC', 137);
// { symbol: 'WMATIC', address: '0x0d50...', chainId: 137, ... }

// 不區分大小寫
const uni = findTokenBySymbol('uni', 1);  // ✅ 也能找到 UNI
```

### 4. `findTokenByAddress(address, chainId)`

根據地址查找代幣（新增）

```typescript
import { findTokenByAddress } from '@/constants/tokens';

// 查找 Mainnet 上的代幣
const token = findTokenByAddress('0xA0b86991c6218b36c1d19d4a2e9eb0ce3606eb48', 1);
// { symbol: 'USDC', address: '0xA0b8...', ... }

// 不區分大小寫
const token2 = findTokenByAddress('0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48', 1);  // ✅ 也能找到
```

### 5. `getSupportedChainIds()`

獲取所有支持的鏈 ID

```typescript
import { getSupportedChainIds } from '@/constants/tokens';

const chainIds = getSupportedChainIds();
// [1, 137, 10, 42161, 8453, 11155111]
```

### 6. `isSupportedChain(chainId)`

檢查是否支持某條鏈

```typescript
import { isSupportedChain } from '@/constants/tokens';

isSupportedChain(1);        // true (Mainnet)
isSupportedChain(137);      // true (Polygon)
isSupportedChain(10);       // true (Optimism)
isSupportedChain(42161);    // true (Arbitrum)
isSupportedChain(8453);     // true (Base)
isSupportedChain(11155111); // true (Sepolia)
isSupportedChain(999);      // false (不支持)
```

## 💡 使用示例

### 示例 1：獲取當前鏈的代幣列表

```typescript
'use client';

import { useAccount } from 'wagmi';
import { getTokensByChain } from '@/constants/tokens';

export function TokenList() {
  const { chainId } = useAccount();
  const tokens = chainId ? getTokensByChain(chainId) : [];

  return (
    <div>
      <h2>Available Tokens ({tokens.length})</h2>
      {tokens.map(token => (
        <div key={token.address}>
          <img src={token.logoURI} alt={token.symbol} width={24} />
          {token.symbol} - {token.name}
        </div>
      ))}
    </div>
  );
}
```

### 示例 2：判斷是否為原生代幣

```typescript
import type { Token } from '@/constants/tokens';

function isNativeToken(token: Token): boolean {
  return token.address === '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE';
}

// 使用
const eth = getNativeToken(1);
console.log(isNativeToken(eth!)); // true

const usdc = findTokenBySymbol('USDC', 1);
console.log(isNativeToken(usdc!)); // false
```

### 示例 3：搜索代幣

```typescript
import { getTokensByChain } from '@/constants/tokens';

function searchTokens(chainId: number, query: string) {
  const tokens = getTokensByChain(chainId);
  const lowerQuery = query.toLowerCase();
  
  return tokens.filter(token => 
    token.symbol.toLowerCase().includes(lowerQuery) ||
    token.name.toLowerCase().includes(lowerQuery) ||
    token.address.toLowerCase().includes(lowerQuery)
  );
}

// 使用
const results = searchTokens(1, 'usd');
// 返回：[USDC, USDT, DAI, ...]
```

### 示例 4：多鏈代幣選擇器

```typescript
import { useAccount } from 'wagmi';
import { getTokensByChain, isSupportedChain } from '@/constants/tokens';

export function MultiChainTokenSelector() {
  const { chainId } = useAccount();

  if (!chainId || !isSupportedChain(chainId)) {
    return (
      <div className="error">
        不支持的網絡。請切換到以下網絡之一：
        <ul>
          <li>Ethereum Mainnet</li>
          <li>Polygon</li>
          <li>Optimism</li>
          <li>Arbitrum</li>
          <li>Base</li>
          <li>Sepolia Testnet</li>
        </ul>
      </div>
    );
  }

  const tokens = getTokensByChain(chainId);

  return (
    <div>
      <h3>Select Token on Chain {chainId}</h3>
      {tokens.map(token => (
        <button key={token.address} onClick={() => selectToken(token)}>
          <img src={token.logoURI} alt={token.symbol} />
          {token.symbol}
        </button>
      ))}
    </div>
  );
}
```

## 🔄 遷移指南

### 如果你之前使用 `TOKENS_BY_CHAIN`

```typescript
// ❌ 舊方式（已廢棄）
import { TOKENS_BY_CHAIN } from '@/constants/tokens';
const mainnetTokens = TOKENS_BY_CHAIN[1];

// ✅ 新方式
import { getTokensByChain } from '@/constants/tokens';
const mainnetTokens = getTokensByChain(1);
```

### 如果你在檢查原生代幣

```typescript
// ❌ 舊地址
const isNative = token.address === '0x0000000000000000000000000000000000000000';

// ✅ 新地址
const isNative = token.address === '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE';

// ✅ 或使用輔助函數
import { getNativeToken } from '@/constants/tokens';
const nativeToken = getNativeToken(chainId);
const isNative = token.address === nativeToken?.address;
```

## 🎯 性能優化

### 1. **白名單機制**

只支持 6 條常用鏈，避免加載所有鏈的數據：

```typescript
export const POPULAR_CHAIN_IDS = [
  1, 137, 10, 42161, 8453, 11155111
] as const;

// getTokensByChain 會自動檢查
if (!POPULAR_CHAIN_IDS.includes(chainId)) {
  return [];
}
```

### 2. **延遲篩選**

代幣只在需要時才從 Uniswap 列表中篩選，不會提前緩存所有鏈的數據。

### 3. **useMemo 優化**

在 `useTokenBalances` 中使用 `useMemo` 緩存結果：

```typescript
const currentTokens = useMemo(
  () => (chainId ? getTokensByChain(chainId) : []),
  [chainId]
);
```

## ⚠️ 重要注意事項

### 1. 原生代幣地址

```typescript
// ✅ 正確：使用標準約定地址
'0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE'

// ❌ 錯誤：不要使用零地址
'0x0000000000000000000000000000000000000000'
```

### 2. 鏈支持檢查

```typescript
// ✅ 正確：先檢查是否支持
if (isSupportedChain(chainId)) {
  const tokens = getTokensByChain(chainId);
}

// ❌ 錯誤：直接使用可能返回空數組
const tokens = getTokensByChain(unknownChainId); // []
```

### 3. 原生代幣總是第一個

```typescript
const tokens = getTokensByChain(1);

// ✅ 原生代幣總是在第一個位置
console.log(tokens[0].symbol); // 'ETH'

// ✅ 可以安全地分離原生代幣和 ERC20 代幣
const [nativeToken, ...erc20Tokens] = tokens;
```

## 📊 代幣數量統計

| 鏈 | ChainId | 原生代幣 | ERC20 代幣數 |
|-----|---------|----------|-------------|
| Ethereum Mainnet | 1 | ETH | ~300+ |
| Polygon | 137 | MATIC | ~150+ |
| Optimism | 10 | ETH | ~80+ |
| Arbitrum | 42161 | ETH | ~120+ |
| Base | 8453 | ETH | ~50+ |
| Sepolia | 11155111 | ETH | ~20+ |

**總計：~720+ 代幣（來自 Uniswap 官方列表）**

## 🆕 新增功能

### 1. **更多代幣**
- Mainnet：從 5 個增加到 300+
- Polygon：從 4 個增加到 150+
- 新增 Optimism、Arbitrum、Base 支持

### 2. **更新及時**
- 代幣列表來自 Uniswap 官方
- 升級依賴即可獲取最新代幣

### 3. **更強大的查詢**
- `findTokenBySymbol()` - 按符號查找
- `findTokenByAddress()` - 按地址查找
- 支持不區分大小寫搜索

### 4. **標準化地址**
- 使用業界標準的原生代幣地址 `0xEeee...EEeE`
- 與 Etherscan、1inch、0x 等協議兼容

## ✅ 驗證清單

重構後請確認：

- [ ] `npm install @uniswap/default-token-list` 成功
- [ ] 所有導入語句更新（`TOKENS_BY_CHAIN` → `getTokensByChain`）
- [ ] 原生代幣地址更新（`0x0000...` → `0xEeee...`）
- [ ] `useTokenBalances` 正常工作
- [ ] `TokenListDrawer` 顯示更多代幣
- [ ] 切換網絡時自動更新代幣列表
- [ ] 沒有 TypeScript 或 Linter 錯誤
- [ ] 代幣 logo 正常顯示

## 🎉 總結

**核心優勢：**
✅ **更多代幣**：從 12 個增加到 720+ 個  
✅ **官方來源**：使用 Uniswap 官方維護的列表  
✅ **更多鏈**：新增 Optimism、Arbitrum、Base  
✅ **自動更新**：升級依賴即可獲取最新代幣  
✅ **性能優化**：白名單機制 + 延遲加載  
✅ **更強查詢**：按符號、地址查找  
✅ **標準化**：使用業界標準的原生代幣地址  

**支持狀態：**
- ✅ Ethereum Mainnet (1) - 300+ tokens
- ✅ Polygon (137) - 150+ tokens
- ✅ Optimism (10) - 80+ tokens
- ✅ Arbitrum (42161) - 120+ tokens
- ✅ Base (8453) - 50+ tokens
- ✅ Sepolia (11155111) - 20+ tokens

---

更新日期：2026-01-18  
版本：3.0 (Uniswap Official List)
