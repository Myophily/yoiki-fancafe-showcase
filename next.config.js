import withBundleAnalyzer from "@next/bundle-analyzer";
import { setupDevPlatform } from "@cloudflare/next-on-pages/next-dev";

const bundleAnalyzer = withBundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    loader: "custom",
    loaderFile: "./src/lib/images/loader.ts",
  },
  // Move src/ components to be accessible
  // experimental: {
  //   externalDir: true,
  // },
  // Performance optimizations
  compress: false, // Cloudflare handles compression
  // Environment variables
  env: {
    NEXT_PUBLIC_API_URL:
      process.env.NEXT_PUBLIC_API_URL || "https://your-domain.com/api",
  },
  // Webpack configuration
  webpack: (config, { isServer }) => {
    // Exclude Node.js modules from client-side bundle
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        crypto: false,
        stream: false,
        util: false,
        os: false,
        buffer: false,
      };
    }

    // External Node.js modules for server-side
    config.externals = config.externals || [];
    if (isServer) {
      config.externals.push("better-sqlite3");
    }

    return config;
  },
};

// Enable Cloudflare development platform
if (process.env.NODE_ENV === "development") {
  setupDevPlatform().catch((error) => {
    console.warn("Failed to setup Cloudflare dev platform:", error);
  });
}

export default bundleAnalyzer(nextConfig);
