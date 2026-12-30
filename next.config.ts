import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  // The community page is now the contact page.
  redirects: async () => [{ source: "/community", destination: "/contact", permanent: true }],
};

export default nextConfig;
