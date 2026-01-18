import type { Address } from 'viem';
import { tokens as uniswapTokens } from '@uniswap/default-token-list';

/**
 * Token 接口定義
 */
export interface Token {
  chainId: number;
  address: Address;
  symbol: string;
  name: string;
  decimals: number;
  logoURI: string;
}

/**
 * 支持的常用鏈 ID 列表
 * 包括：Mainnet, Polygon, Optimism, Arbitrum, Base, Sepolia
 */
export const POPULAR_CHAIN_IDS = [
  1,         // Ethereum Mainnet
  137,       // Polygon
  10,        // Optimism
  42161,     // Arbitrum One
  8453,      // Base
  11155111,  // Sepolia Testnet
] as const;

/**
 * 原生代幣配置
 * Key: ChainId
 * Value: 該鏈的原生代幣信息
 */
const NATIVE_TOKENS: Record<number, Token> = {
  // Ethereum Mainnet
  1: {
    chainId: 1,
    address: '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE' as Address,
    symbol: 'ETH',
    name: 'Ether',
    decimals: 18,
    logoURI: 'https://assets.coingecko.com/coins/images/279/large/ethereum.png',
  },
  // Polygon
  137: {
    chainId: 137,
    address: '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE' as Address,
    symbol: 'MATIC',
    name: 'Polygon',
    decimals: 18,
    logoURI: 'https://assets.coingecko.com/coins/images/4713/large/polygon.png',
  },
  // Optimism
  10: {
    chainId: 10,
    address: '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE' as Address,
    symbol: 'ETH',
    name: 'Ether',
    decimals: 18,
    logoURI: 'https://assets.coingecko.com/coins/images/279/large/ethereum.png',
  },
  // Arbitrum One
  42161: {
    chainId: 42161,
    address: '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE' as Address,
    symbol: 'ETH',
    name: 'Ether',
    decimals: 18,
    logoURI: 'https://assets.coingecko.com/coins/images/279/large/ethereum.png',
  },
  // Base
  8453: {
    chainId: 8453,
    address: '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE' as Address,
    symbol: 'ETH',
    name: 'Ether',
    decimals: 18,
    logoURI: 'https://assets.coingecko.com/coins/images/279/large/ethereum.png',
  },
  // Sepolia Testnet
  11155111: {
    chainId: 11155111,
    address: '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE' as Address,
    symbol: 'ETH',
    name: 'Sepolia Ether',
    decimals: 18,
    logoURI: 'https://assets.coingecko.com/coins/images/279/large/ethereum.png',
  },
};

/**
 * 獲取指定鏈的代幣列表
 * 
 * 從 Uniswap 官方列表中篩選出指定鏈的代幣，並自動添加原生代幣到列表最前面
 * 只支持常用鏈（POPULAR_CHAIN_IDS）以提升性能
 * 
 * @param chainId 鏈 ID
 * @returns 該鏈的代幣數組（原生代幣 + ERC20代幣），如果不支持該鏈則返回空數組
 * 
 * @example
 * ```ts
 * // 獲取 Mainnet 代幣
 * const mainnetTokens = getTokensByChain(1);
 * // 返回：[ETH, WETH, USDC, USDT, ...]
 * 
 * // 獲取 Polygon 代幣
 * const polygonTokens = getTokensByChain(137);
 * // 返回：[MATIC, WMATIC, USDC, USDT, ...]
 * ```
 */
export function getTokensByChain(chainId: number): Token[] {
  // 檢查是否為支持的鏈
  if (!POPULAR_CHAIN_IDS.includes(chainId as (typeof POPULAR_CHAIN_IDS)[number])) {
    return [];
  }

  // 從 Uniswap 官方列表中篩選該鏈的代幣
  const chainTokens = uniswapTokens
    .filter((t) => t.chainId === chainId)
    .map((t) => ({
      chainId: t.chainId,
      address: t.address as Address,
      symbol: t.symbol,
      name: t.name,
      decimals: t.decimals,
      logoURI: t.logoURI,
    }));

  // 獲取該鏈的原生代幣
  const nativeToken = NATIVE_TOKENS[chainId];

  // 將原生代幣插入到列表最前面
  if (nativeToken) {
    return [nativeToken, ...chainTokens];
  }

  return chainTokens;
}

/**
 * 獲取指定鏈的原生代幣
 * 
 * @param chainId 鏈 ID
 * @returns 原生代幣，如果找不到則返回 undefined
 * 
 * @example
 * ```ts
 * const ethToken = getNativeToken(1);      // { symbol: 'ETH', ... }
 * const maticToken = getNativeToken(137);  // { symbol: 'MATIC', ... }
 * ```
 */
export function getNativeToken(chainId: number): Token | undefined {
  return NATIVE_TOKENS[chainId];
}

/**
 * 獲取所有支持的鏈 ID
 * 
 * @returns 所有支持的鏈 ID 數組
 * 
 * @example
 * ```ts
 * const chainIds = getSupportedChainIds();
 * // 返回：[1, 137, 10, 42161, 8453, 11155111]
 * ```
 */
export function getSupportedChainIds(): number[] {
  return [...POPULAR_CHAIN_IDS];
}

/**
 * 檢查是否支持某條鏈
 * 
 * @param chainId 鏈 ID
 * @returns 是否支持
 * 
 * @example
 * ```ts
 * isSupportedChain(1);     // true (Mainnet)
 * isSupportedChain(137);   // true (Polygon)
 * isSupportedChain(999);   // false (不支持)
 * ```
 */
export function isSupportedChain(chainId: number): boolean {
  return POPULAR_CHAIN_IDS.includes(chainId as (typeof POPULAR_CHAIN_IDS)[number]);
}

/**
 * 根據符號和鏈 ID 查找代幣
 * 
 * @param symbol 代幣符號（例如：'USDC', 'WETH'）
 * @param chainId 鏈 ID
 * @returns 找到的代幣，如果不存在則返回 undefined
 * 
 * @example
 * ```ts
 * const usdc = findTokenBySymbol('USDC', 1);
 * // 返回：{ symbol: 'USDC', address: '0xA0b8...', ... }
 * ```
 */
export function findTokenBySymbol(symbol: string, chainId: number): Token | undefined {
  const tokens = getTokensByChain(chainId);
  return tokens.find((t) => t.symbol.toUpperCase() === symbol.toUpperCase());
}

/**
 * 根據地址和鏈 ID 查找代幣
 * 
 * @param address 代幣地址
 * @param chainId 鏈 ID
 * @returns 找到的代幣，如果不存在則返回 undefined
 * 
 * @example
 * ```ts
 * const token = findTokenByAddress('0xA0b86991c6218b36c1d19d4a2e9eb0ce3606eb48', 1);
 * // 返回：{ symbol: 'USDC', address: '0xA0b8...', ... }
 * ```
 */
export function findTokenByAddress(address: Address, chainId: number): Token | undefined {
  const tokens = getTokensByChain(chainId);
  return tokens.find((t) => t.address.toLowerCase() === address.toLowerCase());
}
