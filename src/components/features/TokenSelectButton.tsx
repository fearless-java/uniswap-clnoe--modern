'use client';

import { ChevronDown } from 'lucide-react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { useUIStore } from '@/store/useUIStore';
import type { Token } from '@/constants/tokens';

interface TokenSelectButtonProps {
  selectedToken?: Token;
  onSelectToken?: (token: Token) => void;
  variant?: 'default' | 'outline' | 'secondary' | 'ghost';
  className?: string;
}

/**
 * TokenSelectButton：代幣選擇按鈕組件
 * 用於觸發 TokenListDrawer 並顯示當前選中的代幣
 */
export function TokenSelectButton({
  selectedToken,
  onSelectToken,
  variant = 'outline',
  className,
}: TokenSelectButtonProps) {
  const { openTokenList } = useUIStore();

  const handleClick = () => {
    openTokenList(onSelectToken);
  };

  return (
    <Button
      variant={variant}
      onClick={handleClick}
      className={className}
    >
      {selectedToken ? (
        <>
          {/* 已選擇代幣：顯示圖標和符號 */}
          <div className="relative h-5 w-5 shrink-0">
            <Image
              src={selectedToken.logoURI}
              alt={selectedToken.symbol}
              width={20}
              height={20}
              className="rounded-full"
            />
          </div>
          <span className="font-semibold">{selectedToken.symbol}</span>
        </>
      ) : (
        <>
          {/* 未選擇：顯示提示文字 */}
          <span>選擇代幣</span>
        </>
      )}
      <ChevronDown className="h-4 w-4 opacity-50" />
    </Button>
  );
}
