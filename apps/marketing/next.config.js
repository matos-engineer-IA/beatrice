const { PHASE_DEVELOPMENT_SERVER } = require('next/constants');

/** @returns {import('next').NextConfig} */
module.exports = function nextConfig(phase) {
  return {
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? '.next-dev' : '.next',
  };
};
