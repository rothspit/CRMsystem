import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/stores/shibuya",
        destination: "/stores/nishifuna",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
