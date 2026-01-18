import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { Token } from '@/constants/tokens';
import { getTokensByChain } from '@/constants/tokens';

/**
 * 獨立字段類型：標識用戶正在輸入的是哪個字段
 */
type IndependentField = 'INPUT' | 'OUTPUT';

/**
 * 交換設置接口
 */
interface SwapSettings {
  slippage: number; // 滑點容忍度（百分比）
  deadline: number; // 交易截止時間（分鐘）
}

/**
 * Swap State 接口
 */
interface SwapState {
  // ========== 狀態 ==========
  tokenIn: Token;
  tokenOut: Token | undefined;
  typedValue: string;
  independentField: IndependentField;
  swapSettings: SwapSettings;

  // ========== 動作 ==========
  setTokenIn: (token: Token) => void;
  setTokenOut: (token: Token | undefined) => void;
  switchTokens: () => void;
  setTypedValue: (value: string, field: IndependentField) => void;
  setSwapSettings: (settings: Partial<SwapSettings>) => void;
}

/**
 * Swap Store：管理代幣交換的全局狀態
 */
export const useSwapStore = create<SwapState>()(
  devtools(
    (set) => ({
      // ========== 初始狀態 ==========
      tokenIn: getTokensByChain(1)[0] || {
        chainId: 1,
        address: '0x0000000000000000000000000000000000000000' as `0x${string}`,
        symbol: 'ETH',
        name: 'Ether',
        decimals: 18,
        logoURI: 'https://assets.coingecko.com/coins/images/279/large/ethereum.png',
      }, // 默認使用 Mainnet ETH
      tokenOut: undefined,
      typedValue: '',
      independentField: 'INPUT',
      swapSettings: {
        slippage: 0.5, // 0.5%
        deadline: 20, // 20分鐘
      },

      // ========== 動作實現 ==========
      
      /**
       * 設置輸入代幣
       */
      setTokenIn: (token) =>
        set(
          { tokenIn: token },
          false,
          'setTokenIn'
        ),

      /**
       * 設置輸出代幣
       */
      setTokenOut: (token) =>
        set(
          { tokenOut: token },
          false,
          'setTokenOut'
        ),

      /**
       * 交換 tokenIn 和 tokenOut 的位置
       */
      switchTokens: () =>
        set(
          (state) => ({
            tokenIn: state.tokenOut || state.tokenIn,
            tokenOut: state.tokenIn,
          }),
          false,
          'switchTokens'
        ),

      /**
       * 設置用戶輸入的值和輸入來源
       */
      setTypedValue: (value, field) =>
        set(
          {
            typedValue: value,
            independentField: field,
          },
          false,
          'setTypedValue'
        ),

      /**
       * 更新交換設置（滑點、截止時間）
       */
      setSwapSettings: (settings) =>
        set(
          (state) => ({
            swapSettings: {
              ...state.swapSettings,
              ...settings,
            },
          }),
          false,
          'setSwapSettings'
        ),
    }),
    {
      name: 'SwapStore', // DevTools 中顯示的名稱
    }
  )
);
