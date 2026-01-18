import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'assets.coingecko.com',
      },
    ],
    // 暫時禁用圖片優化以避免私有 IP 問題
    unoptimized: true,
  },
};

export default nextConfig;
