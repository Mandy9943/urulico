/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ["utfs.io", "images.unsplash.com", "wp.profesionales.uy"],
    // Serve images as-is so they don't use Vercel's Image Optimization quota.
    unoptimized: true,
  },
};

module.exports = nextConfig;
