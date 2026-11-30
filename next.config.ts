import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    // Avoid failing the Vercel build on ESLint config resolution issues
    ignoreDuringBuilds: true,
  },
  typescript: {
    // Keep type checking strict; only ignore if you hit temporary type issues
    ignoreBuildErrors: false,
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "*.cloudinary.com" },
    ],
  },
};

export default nextConfig;
