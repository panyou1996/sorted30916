import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://lfkfnevaktqiksgnyrra.supabase.co; font-src 'self'; connect-src 'self' https://lfkfnevaktqiksgnyrra.supabase.co https://*.supabase.co",
          },
        ],
      },
    ]
  },
};

export default nextConfig;
