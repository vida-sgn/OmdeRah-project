import type { NextConfig } from "next";

const isStaticExport = process.env.NEXT_OUTPUT === "export";

const nextConfig: NextConfig = {
  /* config options here */
  ...(isStaticExport
    ? {
        output: "export" as const,
        basePath: process.env.NEXT_BASE_PATH || undefined,
        trailingSlash: true,
      }
    : {}),
  experimental: {
    agentFeedback: true,
  },
  ...(isStaticExport ? {} : { cacheComponents: true, partialPrefetching: true }),
  images: {
    ...(isStaticExport ? { unoptimized: true } : {}),
    // تصاویر نمونه کالاها از Unsplash می‌آیند و باید برای next/image مجاز شوند
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
