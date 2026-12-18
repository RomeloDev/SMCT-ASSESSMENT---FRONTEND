import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/v1/staff/:path*",
        destination: `${process.env.LARAVEL_ORIGIN ?? "http://127.0.0.1:8000"}/api/v1/staff/:path*`,
      },
    ];
  },
};

export default nextConfig;
