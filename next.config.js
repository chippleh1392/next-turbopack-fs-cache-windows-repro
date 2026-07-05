/** @type {import('next').NextConfig} */
module.exports = {
  experimental: {
    turbopackFileSystemCacheForDev: true,
    turbopackMemoryEviction: 'full',
  },
}
