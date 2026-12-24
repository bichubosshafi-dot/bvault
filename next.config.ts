import type { NextConfig } from "next";

// The app is fully client-side. For public static hosting (Sites), build with
// STATIC_EXPORT=1 to write plain HTML/CSS/JS to `out/`.
const isStaticExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  ...(isStaticExport
    ? {
        output: "export" as const,
        trailingSlash: true,
      }
    : {}),
};

export default nextConfig;
