import { TokenListDrawer } from "@/components/features/TokenListDrawer";
import { SwapCard } from "@/components/features/SwapCard";

export default function Home() {
  return (
    <div className="container mx-auto flex min-h-screen flex-col items-center justify-center p-8">
      {/* 交換卡片 */}
      <SwapCard />

      {/* 代幣列表抽屜（全局組件）*/}
      <TokenListDrawer />
    </div>
  );
}
