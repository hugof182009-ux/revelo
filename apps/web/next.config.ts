import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Images déjà optimisées (WebP, tailles adaptées) : servies telles quelles,
  // sans service de redimensionnement payant chez l'hébergeur.
  images: { unoptimized: true },
};

export default nextConfig;
