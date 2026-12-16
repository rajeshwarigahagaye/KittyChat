import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  typedRoutes:true,
  devIndicators: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'i.pinimg.com',
        pathname: '/**',
      },
    ],
  },
  turbopack: {
    root: __dirname,
    resolveAlias: {
      '@/lib': path.resolve(__dirname, './lib'),
      '@/components': path.resolve(__dirname, './components'),
      '@': path.resolve(__dirname, './src'),
    },
  },
  webpack: (config, { isServer }) => {
    // Add aliases for webpack (fallback for when not using turbopack)
    config.resolve.alias['@/lib'] = path.resolve(__dirname, './lib');
    config.resolve.alias['@/components'] = path.resolve(__dirname, './components');
    config.resolve.alias['@'] = path.resolve(__dirname, './src');
    
    return config;
  },
};

export default nextConfig;
