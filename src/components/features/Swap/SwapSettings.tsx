'use client';

import { useState } from 'react';
import { Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { useSwapStore } from '@/store/useSwapStore';

/**
 * SwapSettings：交易設置組件
 * 提供滑點容忍度和交易截止時間的配置
 */
export function SwapSettings() {
  const { swapSettings, setSwapSettings } = useSwapStore();
  const [customSlippage, setCustomSlippage] = useState('');
  const [isCustomSlippage, setIsCustomSlippage] = useState(false);
  const [deadlineInput, setDeadlineInput] = useState(swapSettings.deadline.toString());

  // 預設滑點選項
  const slippageOptions = [
    { label: 'Auto', value: 0.5 },
    { label: '0.5%', value: 0.5 },
    { label: '1%', value: 1.0 },
  ];

  /**
   * 處理預設滑點選項點擊
   */
  const handleSlippageClick = (value: number, label: string) => {
    setSwapSettings({ slippage: value });
    setIsCustomSlippage(label === 'Auto' ? false : false);
    setCustomSlippage('');
  };

  /**
   * 處理自定義滑點輸入
   */
  const handleCustomSlippageChange = (value: string) => {
    setCustomSlippage(value);
    const numValue = parseFloat(value);
    if (!isNaN(numValue) && numValue > 0 && numValue <= 50) {
      setSwapSettings({ slippage: numValue });
      setIsCustomSlippage(true);
    }
  };

  /**
   * 處理交易截止時間輸入
   */
  const handleDeadlineInputChange = (value: string) => {
    // 允許用戶自由輸入
    setDeadlineInput(value);
  };

  /**
   * 處理交易截止時間失焦校驗
   */
  const handleDeadlineBlur = () => {
    const numValue = parseInt(deadlineInput);
    
    // 校驗：必須是數字，且在 1-180 範圍內
    if (!isNaN(numValue) && numValue >= 1 && numValue <= 180) {
      // 合法，更新全局狀態
      setSwapSettings({ deadline: numValue });
      setDeadlineInput(numValue.toString());
    } else {
      // 不合法，重置為默認值 20
      setSwapSettings({ deadline: 20 });
      setDeadlineInput('20');
    }
  };

  /**
   * 根據滑點值獲取顏色類名
   */
  const getSlippageColorClass = () => {
    if (swapSettings.slippage > 20) {
      return 'text-red-600 dark:text-red-500';
    } else if (swapSettings.slippage > 5) {
      return 'text-amber-600 dark:text-amber-500';
    }
    return 'text-muted-foreground';
  };

  return (
    <div className="flex items-center gap-1">
      {/* 滑點顯示 */}
      <span className={`text-sm font-medium ${getSlippageColorClass()}`}>
        {swapSettings.slippage}%
      </span>
      
      {/* 設置彈出框 */}
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-full"
            aria-label="Transaction Settings"
          >
            <Settings className="h-5 w-5" />
          </Button>
        </PopoverTrigger>
      
      <PopoverContent className="w-80" align="end">
        <div className="space-y-4">
          {/* 標題 */}
          <div>
            <h3 className="font-semibold text-lg">Transaction Settings</h3>
          </div>

          {/* 滑點容忍度 */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Slippage Tolerance</label>
            
            {/* 快捷按鈕 */}
            <div className="flex gap-2">
              {slippageOptions.map((option) => (
                <Button
                  key={option.label}
                  variant={
                    !isCustomSlippage && swapSettings.slippage === option.value
                      ? 'default'
                      : 'outline'
                  }
                  size="sm"
                  onClick={() => handleSlippageClick(option.value, option.label)}
                  className="flex-1"
                >
                  {option.label}
                </Button>
              ))}
            </div>

            {/* 自定義滑點輸入 */}
            <div className="relative">
              <Input
                type="number"
                placeholder="Custom"
                value={customSlippage}
                onChange={(e) => handleCustomSlippageChange(e.target.value)}
                className="pr-8"
                min="0"
                max="50"
                step="0.1"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                %
              </span>
            </div>

            {/* 滑點警告 */}
            {swapSettings.slippage > 5 && (
              <p className="text-xs text-amber-600 dark:text-amber-500">
                ⚠️ 高滑點可能導致不利的交易
              </p>
            )}
            {swapSettings.slippage < 0.1 && swapSettings.slippage > 0 && (
              <p className="text-xs text-amber-600 dark:text-amber-500">
                ⚠️ 低滑點可能導致交易失敗
              </p>
            )}
          </div>

          {/* 交易截止時間 */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Transaction Deadline</label>
            <div className="relative">
              <Input
                type="text"
                value={deadlineInput}
                onChange={(e) => handleDeadlineInputChange(e.target.value)}
                onBlur={handleDeadlineBlur}
                placeholder="1-180"
                className="pr-20"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                minutes
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              交易將在 {swapSettings.deadline} 分鐘後自動取消（範圍: 1-180 分鐘）
            </p>
          </div>

          {/* 當前設置摘要 */}
          <div className="pt-2 border-t">
            <p className="text-xs text-muted-foreground">
              當前設置：滑點 {swapSettings.slippage}% · 截止 {swapSettings.deadline} 分鐘
            </p>
          </div>
        </div>
      </PopoverContent>
    </Popover>
    </div>
  );
}
