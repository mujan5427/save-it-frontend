import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  async rewrites() {
    const target = process.env.NEXT_PUBLIC_API_URL?.trim();
    if (!target || target === 'https://build.invalid') return [];
    return [
      {
        source: '/api/proxy/:path*',
        destination: `${target.replace(/\/$/, '')}/:path*`,
      },
    ];
  },
};

export default nextConfig;
