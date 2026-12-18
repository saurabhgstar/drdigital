/** @type {import('next').NextConfig} */
const nextConfig = {
  // Standalone server output (used by Hostinger and most Node hosts).
  output: 'standalone',
  serverExternalPackages: ['@electric-sql/pglite', '@react-pdf/renderer', 'pg'],
  // pdfkit loads its built-in fonts (Helvetica etc.) and colour profile with dynamic paths
  // that file tracing cannot see, so copy them into the server output explicitly.
  outputFileTracingIncludes: {
    '/**/*': [
      './node_modules/pdfkit/js/standard-fonts/**/*',
      './node_modules/pdfkit/js/chunks/**/*',
      './node_modules/pdfkit/js/data/**/*',
      './node_modules/pdfkit/js/*.icc',
      './public/logo.png',
    ],
  },
  experimental: { serverActions: { bodySizeLimit: '100mb' } },
  poweredByHeader: false,
  // The AI Website Checker was merged into the SEO Analyzer
  async redirects() {
    return [
      { source: '/ai-website-checker', destination: '/seo-analyzer', permanent: true },
      { source: '/ai-website-checker/report/:id', destination: '/seo-analyzer/report/:id', permanent: true },
    ];
  },
};
export default nextConfig;
