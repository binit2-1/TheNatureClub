import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: process.cwd(),
  },
  // Public files are served with max-age=0 by default; the footer video is large enough to matter.
  async headers() {
    return [
      {
        source: "/videos/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }],
      },
    ];
  },
  images: {
    // Resize on the source CDNs (Sanity, Unsplash) rather than the Next.js optimizer.
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    // The defaults jump from 2048 to 3840; 2880 suits most high-resolution laptops.
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 2880, 3840],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      // Placeholder exhibit photos (picsum redirects to its fastly CDN).
      {
        protocol: "https",
        hostname: "picsum.photos",
      },
      {
        protocol: "https",
        hostname: "fastly.picsum.photos",
      },
    ],
  },
};

export default nextConfig;
