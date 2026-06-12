import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
};

module.exports = {
  allowedDevOrigins: ['192.168.1.89'],
}

export default nextConfig;


// import withPWA from "@ducanh2912/next-pwa";

// export default withPWA({
//   dest: "public",
//   disable: process.env.NODE_ENV === "development",
// })({
//   // tu config normal de next aquí
// });