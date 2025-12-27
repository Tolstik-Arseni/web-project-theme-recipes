import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Остаёмся на Webpack (Turbopack не используем) и подключаем svgr.
  webpack: (config) => {
    config.module.rules.push({
      test: /\.svg$/i,
      issuer: /\.[jt]sx?$/,
      use: ['@svgr/webpack'],
    });

    return config;
  },
  // Фиксируем корень, чтобы Next не подхватывал lockfile выше по дереву.
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;
