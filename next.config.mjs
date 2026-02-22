import  withBundleAnalyzer from "@next/bundle-analyzer";

const withAnalyzer = withBundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
});

const nextConfig = withAnalyzer({
  reactStrictMode: true,
  staticPageGenerationTimeout: 120,
  images: {
    remotePatterns: [
      { hostname: "static.okx.com" },
      { hostname: "api.dextrading.com" },
      { hostname: "blog.dextrading.com" },
      { hostname: "static.oklink.com" },
      { hostname: "95.81.93.198" },
      { hostname: "i.pravatar.cc" },
      { hostname: "coin-images.coingecko.com" },
    ],
    domains: [
      "api.dextrading.com",
      "static.okx.com",
      "blog.dextrading.com",
      "static.oklink.com",
      "95.81.93.198",
      "i.pravatar.cc",
      "coin-images.coingecko.com",
    ],
  },
  compress: true,
});

export default nextConfig;
