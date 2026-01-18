'use client';

import Image from 'next/image';
import { useAccount } from 'wagmi';
import { useUIStore } from '@/store/useUIStore';
import { type Token } from '@/constants/tokens';
import { useTokenBalances, type TokenWithBalance } from '@/hooks/logic/useTokenBalances';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

/**
 * TokenItem 子組件：顯示單個代幣項目
 */
interface TokenItemProps {
  token: TokenWithBalance;
  onSelect?: (token: Token) => void;
}

function TokenItem({ token, onSelect }: TokenItemProps) {
  // 格式化餘額顯示（保留 4 位小數）
  const formatBalance = (balance: string): string => {
    const num = parseFloat(balance);
    if (num === 0) return '0.00';
    if (num < 0.0001) return '< 0.0001';
    if (num < 1) return num.toFixed(4);
    if (num < 1000) return num.toFixed(2);
    if (num < 1000000) return num.toFixed(0);
    return (num / 1000000).toFixed(2) + 'M';
  };

  return (
    <button
      onClick={() => onSelect?.(token)}
      className="flex w-full items-center gap-3 rounded-lg p-3 transition-colors hover:bg-accent"
    >
      {/* 左側：代幣圖標 */}
      <div className="relative h-8 w-8 shrink-0">
        <Image
          src={token.logoURI}
          alt={token.symbol}
          width={32}
          height={32}
          className="rounded-full"
        />
      </div>

      {/* 中間：代幣信息 */}
      <div className="flex flex-1 flex-col items-start">
        <span className="font-bold text-foreground">{token.symbol}</span>
        <span className="text-sm text-muted-foreground">{token.name}</span>
      </div>

      {/* 右側：真實餘額 */}
      <div className="text-sm font-medium text-foreground">
        {formatBalance(token.balance)}
      </div>
    </button>
  );
}

/**
 * TokenListDrawer：代幣選擇對話框組件
 * 
 * 功能：
 * 1. 自動根據當前鏈 ID 獲取代幣列表
 * 2. 查詢並顯示真實餘額
 * 3. 原生代幣通過 useBalance 查詢
 * 4. ERC20 代幣通過 Multicall 批量查詢
 */
export function TokenListDrawer() {
  const { isTokenListOpen, setTokenListOpen, tokenSelectCallback } = useUIStore();
  const { isConnected } = useAccount();
  
  // 使用 useTokenBalances Hook 獲取帶餘額的代幣列表
  // 當用戶切換網絡時，Hook 會自動：
  // 1. 檢測到 chainId 變化
  // 2. 生成新的代幣列表 (getTokensByChain)
  // 3. 查詢原生代幣餘額 (useBalance)
  // 4. 批量查詢 ERC20 代幣餘額 (useReadContracts)
  const { data: tokensWithBalance, isLoading } = useTokenBalances();

  const handleTokenSelect = (token: Token) => {
    // 如果有回調函數，則調用它
    if (tokenSelectCallback) {
      tokenSelectCallback(token);
    }
    // 關閉對話框
    setTokenListOpen(false);
  };

  return (
    <Dialog open={isTokenListOpen} onOpenChange={setTokenListOpen}>
      <DialogContent className="flex max-h-[80vh] max-w-md flex-col">
        <DialogHeader>
          <DialogTitle>Select a Token</DialogTitle>
        </DialogHeader>

        {/* 代幣列表：固定最大高度並啟用滾動 */}
        <div className="flex max-h-[60vh] flex-col gap-1 overflow-y-auto pr-2">
          {!isConnected ? (
            // 未連接錢包
            <div className="p-4 text-center text-sm text-muted-foreground">
              請先連接錢包
            </div>
          ) : isLoading ? (
            // 加載中
            <div className="p-4 text-center text-sm text-muted-foreground">
              載入代幣列表中...
            </div>
          ) : tokensWithBalance.length > 0 ? (
            // 顯示代幣列表
            tokensWithBalance.map((token) => (
              <TokenItem
                key={`${token.chainId}-${token.address}`}
                token={token}
                onSelect={handleTokenSelect}
              />
            ))
          ) : (
            // 空狀態
            <div className="p-4 text-center text-sm text-muted-foreground">
              當前鏈沒有可用的代幣
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
