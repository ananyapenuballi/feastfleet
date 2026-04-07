/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Seeded menu/restaurant art uses images.unsplash.com only (see prisma/data/demo-restaurants.ts).
    // Pexels is allowed so partner-added URLs work without a config change.
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/**" },
      { protocol: "https", hostname: "images.pexels.com", pathname: "/**" },
    ],
  },
};

export default nextConfig;
