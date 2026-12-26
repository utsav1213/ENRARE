import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cache Components is off so that unknown products return a real 404 status.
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
