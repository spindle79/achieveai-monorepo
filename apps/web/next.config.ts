import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  reactStrictMode: true,

  // Turbopack configuration for faster development
  turbopack: {
    // Rules for custom file loaders
  },

  // Transpile monorepo packages
  transpilePackages: ['@achieveai/ui', '@achieveai/utils', '@achieveai/types', '@achieveai/api'],

  // Experimental features
  experimental: {
    // Enable any Next.js 16 experimental features here
  },
};

export default nextConfig;
