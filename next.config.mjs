const basePath = '/dalian-historical-atlas';

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath,
  transpilePackages: ['maplibre-gl'],
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
};

export default nextConfig;
