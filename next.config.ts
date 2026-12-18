import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com" }],
  },
  // Verwijderde projecten: oude links komen netjes uit op het overzicht.
  async redirects() {
    return [{ source: "/projecten/smaakverkenners", destination: "/projecten", permanent: false }];
  },
};

export default nextConfig;
