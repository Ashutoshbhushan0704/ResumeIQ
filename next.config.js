/** @type {import('next').NextConfig} */
const nextConfig = {
  // Next 15/16 moved this out of experimental.
  serverExternalPackages: ['pdf-parse'],
};

module.exports = nextConfig;
