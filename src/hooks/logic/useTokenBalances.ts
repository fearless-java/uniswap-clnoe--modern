import { useMemo } from 'react';
import { formatUnits } from 'viem';
import { erc20Abi } from 'viem';
import { useAccount, useReadContracts, useBalance } from 'wagmi';
import { getTokensByChain, type Token } from '@/constants/tokens';

/**
 * 帶有餘額的代幣接口
 */
export interface TokenWithBalance extends Token {
  balance: string; // 格式化後的餘額字符串
  balanceRaw?: bigint; // 原始 BigInt 餘額（可選）
}

/**
 * useTokenBalances Hook
 * 
 * 獲取用戶的代幣餘額，包括原生代幣和 ERC20 代幣
 * 使用 Multicall 批量查詢以提高效率
 * 自動根據當前連接的鏈返回對應的代幣
 * 支持多鏈：當用戶切換網絡時，自動更新代幣列表
 * 
 * @returns {Object} 包含 data, isLoading, isError, refetch
 */
export function useTokenBalances() {
  const { address, isConnected, chainId } = useAccount();

  // 動態選擇當前鏈的代幣列表
  // 如果當前鏈沒有配置代幣（例如用戶切到了未配置的鏈），則為空數組
  // getTokensByChain 會自動從 Uniswap 官方列表中篩選並添加原生代幣
  const currentTokens = useMemo(
    () => (chainId ? getTokensByChain(chainId) : []),
    [chainId]
  );

  // 獲取原生代幣（地址為 0xEeee...EEeE 的代幣）
  const nativeToken = useMemo(
    () => currentTokens.find((token: Token) => token.address === '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE'),
    [currentTokens]
  );

  // 獲取原生代幣餘額
  // useBalance 會自動適配當前鏈的原生幣：
  // - Mainnet: ETH
  // - Polygon: MATIC
  // - Sepolia: SepoliaETH
  const {
    data: nativeBalanceData,
    isLoading: isNativeLoading,
    isError: isNativeError,
    refetch: refetchNative,
  } = useBalance({
    address,
    chainId, // 明確指定 chainId，確保查詢正確的鏈
    query: {
      enabled: isConnected && !!address && !!nativeToken,
    },
  });

  // 過濾出 ERC20 代幣（排除原生代幣）
  const erc20Tokens = useMemo(
    () => currentTokens.filter((token: Token) => token.address !== '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE'),
    [currentTokens]
  );

  // 使用 Multicall 批量查詢 ERC20 代幣餘額
  // 基於 currentTokens 動態生成 contracts 配置
  const {
    data: erc20BalancesData,
    isLoading: isErc20Loading,
    isError: isErc20Error,
    refetch: refetchErc20,
  } = useReadContracts({
    contracts: erc20Tokens.map((token: Token) => ({
      address: token.address,
      abi: erc20Abi,
      functionName: 'balanceOf',
      args: [address as `0x${string}`],
      chainId: chainId, // 確保使用當前的 chainId
    })),
    query: {
      enabled: isConnected && !!address && erc20Tokens.length > 0,
    },
  });

  // 合併數據並格式化
  // 返回：原生幣 (Native) + 代幣列表 (Tokens)
  const data: TokenWithBalance[] = useMemo(() => {
    if (!isConnected || !address || !chainId) {
      // 用戶未連接錢包或未選擇鏈，返回當前鏈的所有餘額為 "0"
      return currentTokens.map((token: Token) => ({
        ...token,
        balance: '0',
        balanceRaw: BigInt(0),
      }));
    }

    // 如果當前鏈沒有配置代幣，返回空數組
    if (currentTokens.length === 0) {
      return [];
    }

    const result: TokenWithBalance[] = [];

    // 1. 添加原生代幣餘額（第一個位置）
    // 原生幣會根據當前鏈自動適配：
    // - Mainnet: ETH
    // - Polygon: MATIC
    // - Sepolia: SepoliaETH
    if (nativeToken) {
      result.push({
        ...nativeToken,
        balance: nativeBalanceData
          ? formatUnits(nativeBalanceData.value, nativeToken.decimals)
          : '0',
        balanceRaw: nativeBalanceData?.value || BigInt(0),
      });
    }

    // 2. 添加 ERC20 代幣餘額
    erc20Tokens.forEach((token: Token, index: number) => {
      const balanceResult = erc20BalancesData?.[index];
      
      let balance = '0';
      let balanceRaw = BigInt(0);

      if (balanceResult?.status === 'success' && balanceResult.result) {
        balanceRaw = balanceResult.result as bigint;
        balance = formatUnits(balanceRaw, token.decimals);
      }

      result.push({
        ...token,
        balance,
        balanceRaw,
      });
    });

    return result;
  }, [address, isConnected, chainId, nativeToken, nativeBalanceData, erc20BalancesData, erc20Tokens, currentTokens]);

  // 組合 loading 和 error 狀態
  const isLoading = isNativeLoading || isErc20Loading;
  const isError = isNativeError || isErc20Error;

  // 組合 refetch 函數
  const refetch = async () => {
    await Promise.all([refetchNative(), refetchErc20()]);
  };

  return {
    data,
    isLoading,
    isError,
    refetch,
  };
}
