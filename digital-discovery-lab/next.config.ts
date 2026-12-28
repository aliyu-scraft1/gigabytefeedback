import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    root: projectRoot,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "chatgpt.com", pathname: "/favicon.ico" },
      { protocol: "https", hostname: "github.com", pathname: "/favicon.ico" },
      { protocol: "https", hostname: "www.canva.com", pathname: "/favicon.ico" },
      { protocol: "https", hostname: "carrd.co", pathname: "/favicon.ico" },
      { protocol: "https", hostname: "www.khanacademy.org", pathname: "/favicon.ico" },
      { protocol: "https", hostname: "obsidian.md", pathname: "/favicon.ico" },
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/review-thumbnails/**" },
    ],
  },
};

export default nextConfig;
