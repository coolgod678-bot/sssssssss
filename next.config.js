/** @type {import('next').NextConfig} */
const nextConfig = {
  // Transpile the internal @deriv/core package (ships uncompiled TS source).
  transpilePackages: ['@deriv/core'],

  // Produce a fully static export in the /out directory when building for
  // production, so the app can be served from any static file host.
  // (See README "Step 4: Build for Production".)
  output: 'export',

  // Static export has no Node.js server, so images must be unoptimized.
  images: {
    unoptimized: true,
  },
}

module.exports = nextConfig
