'use client';

import { ArrowDownUp } from 'lucide-react';
import { TokenSelectButton } from '@/components/features/TokenSelectButton';
import { SwapSettings } from '@/components/features/Swap/SwapSettings';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useSwapStore } from '@/store/useSwapStore';

/**
 * SwapCard：代幣交換卡片組件
 * 使用全局 SwapStore 管理交換狀態
 */
export function SwapCard() {
  // 從全局 store 讀取狀態
  const {
    tokenIn,
    tokenOut,
    typedValue,
    independentField,
    setTokenIn,
    setTokenOut,
    setTypedValue,
    switchTokens,
  } = useSwapStore();

  return (
    <div className="w-full max-w-md rounded-xl border bg-card p-6 shadow-lg">
      {/* 標題和設置 */}
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold">交換代幣</h2>
        <SwapSettings />
      </div>

      {/* 從 (From) */}
      <div className="mb-2 rounded-lg border bg-muted/50 p-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm text-muted-foreground">從</span>
          <span className="text-sm text-muted-foreground">餘額: 0.00</span>
        </div>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            placeholder="0.0"
            value={independentField === 'INPUT' ? typedValue : ''}
            onChange={(e) => setTypedValue(e.target.value, 'INPUT')}
            className="border-0 bg-transparent p-0 text-2xl focus-visible:ring-0"
          />
          <TokenSelectButton 
            selectedToken={tokenIn}
            onSelectToken={setTokenIn}
          />
        </div>
      </div>

      {/* 交換按鈕 */}
      <div className="my-2 flex justify-center">
        <Button
          variant="ghost"
          size="icon"
          onClick={switchTokens}
          className="rounded-full"
        >
          <ArrowDownUp className="h-4 w-4" />
        </Button>
      </div>

      {/* 到 (To) */}
      <div className="mb-6 rounded-lg border bg-muted/50 p-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm text-muted-foreground">到</span>
          <span className="text-sm text-muted-foreground">餘額: 0.00</span>
        </div>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            placeholder="0.0"
            value={independentField === 'OUTPUT' ? typedValue : ''}
            onChange={(e) => setTypedValue(e.target.value, 'OUTPUT')}
            className="border-0 bg-transparent p-0 text-2xl focus-visible:ring-0"
          />
          <TokenSelectButton 
            selectedToken={tokenOut}
            onSelectToken={setTokenOut}
          />
        </div>
      </div>

      {/* 交換按鈕 */}
      <Button 
        className="w-full" 
        size="lg" 
        disabled={!tokenOut || !typedValue}
      >
        {!tokenOut ? '選擇代幣' : !typedValue ? '輸入數量' : '連接錢包進行交換'}
      </Button>
    </div>
  );
}
