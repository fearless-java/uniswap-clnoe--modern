'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Search } from 'lucide-react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { Input } from '@/components/ui/input';

/**
 * 導航欄菜單項定義
 */
const MENU_ITEMS = [
  { name: 'Swap', href: '/swap' },
  { name: 'Tokens', href: '/tokens' },
  { name: 'Pools', href: '/pools' },
];

const Navbar = () => {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-zinc-200 bg-white/80 backdrop-blur-md dark:border-zinc-800 dark:bg-black/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* 左側區域：Logo & 菜單 */}
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2">
            {/* Logo 佔位符，後續可替換為真實路徑 */}
            <div className="relative h-8 w-8 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
              <Image
                src="/next.svg" // 暫時使用 next.svg 作為 Logo 佔位
                alt="Logo"
                fill
                className="object-contain p-1 dark:invert"
              />
            </div>
            <span className="hidden font-bold sm:inline-block">Uniswap</span>
          </Link>

          {/* 響應式菜單：手機端隱藏，桌面端顯示 */}
          <div className="hidden items-center gap-6 md:flex">
            {MENU_ITEMS.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="text-sm font-medium text-zinc-600 transition-colors hover:text-black dark:text-zinc-400 dark:hover:text-white"
              >
                {item.name}
              </Link>
            ))}
          </div>
        </div>

        {/* 中間區域：搜尋框 */}
        <div className="flex flex-1 justify-center px-4 max-w-md">
          <div className="relative w-full">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <Search className="h-4 w-4 text-zinc-400" />
            </div>
            <Input
              type="text"
              placeholder="Search tokens or pools"
              className="w-full bg-secondary pl-10 pr-4 border-none rounded-xl focus-visible:ring-1 focus-visible:ring-zinc-300 dark:focus-visible:ring-zinc-700"
            />
          </div>
        </div>

        {/* 右側區域：錢包連接 */}
        <div className="flex items-center gap-4">
          <ConnectButton 
            accountStatus="address"
            showBalance={true}
            chainStatus="icon"
          />
        </div>

      </div>
    </nav>
  );
};

export default Navbar;
