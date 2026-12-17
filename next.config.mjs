/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['@electric-sql/pglite', '@react-pdf/renderer', 'pg'],
  experimental: { serverActions: { bodySizeLimit: '30mb' } },
  poweredByHeader: false,
};
export default nextConfig;
