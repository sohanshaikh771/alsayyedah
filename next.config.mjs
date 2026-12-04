/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "firebasestorage.googleapis.com",
      },
      {
        protocol: "https",
        hostname: "*.googleusercontent.com",
      },
    ],
  },
  async redirects() {
    return [
      { source: "/abayas", destination: "/abaya", permanent: true },
      { source: "/burqa", destination: "/burkha", permanent: true },
      { source: "/burqas", destination: "/burkha", permanent: true },
      { source: "/burka", destination: "/burkha", permanent: true },
      { source: "/burkhas", destination: "/burkha", permanent: true },
      { source: "/hijabs", destination: "/hijab", permanent: true },
      { source: "/niqabs", destination: "/niqab", permanent: true },
      { source: "/khimer", destination: "/khimar", permanent: true },
      { source: "/khimmar", destination: "/khimar", permanent: true },
      { source: "/khimars", destination: "/khimar", permanent: true },
    ];
  },
};

export default nextConfig;
