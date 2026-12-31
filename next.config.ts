import type { NextConfig } from "next";

/** GitHub Pages serves the site from a folder named after the repository, for example "/new-year-presents". */
const basePath = process.env.BASE_PATH ?? "";

const nextConfig: NextConfig = {
  // Plain files in `out`, no server needed.
  output: "export",
  basePath,
  // Folders with index.html, which every static host understands.
  trailingSlash: true,
  images: { unoptimized: true },
  // Draws the gift cards during the build; a native module can't be bundled.
  serverExternalPackages: ["@napi-rs/canvas"],
  // next/image doesn't add basePath to its src by itself.
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  // Lets phones on the same Wi-Fi open the dev server. No effect in production.
  allowedDevOrigins: ["192.168.*.*"],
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
