
import { create } from 'zustand';
import type { Token } from '@/constants/tokens';


interface UIState {
  
  isTokenListOpen: boolean;

  tokenSelectCallback?: (token: Token) => void;
  
  setTokenListOpen: (open: boolean) => void;
  
  toggleTokenList: () => void;
 
  openTokenList: (callback?: (token: Token) => void) => void;
}

// 创建并导出 UI 状态管理 store
export const useUIStore = create<UIState>((set) => ({
 
  isTokenListOpen: false,
  
  tokenSelectCallback: undefined,

  setTokenListOpen: (open) => set({ isTokenListOpen: open }),

  toggleTokenList: () => set((state) => ({ isTokenListOpen: !state.isTokenListOpen })),
  
  openTokenList: (callback) => set({ isTokenListOpen: true, tokenSelectCallback: callback }),
}));
