/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "utfs.io" },
      { protocol: "https", hostname: "*.ufs.sh" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "wp.profesionales.uy" },
    ],
    // Serve images as-is so they don't use Vercel's Image Optimization quota.
    unoptimized: true,
  },
};

module.exports = nextConfig;
