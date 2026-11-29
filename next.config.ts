// import type { NextConfig } from "next";
// const nextConfig: NextConfig = {
//   allowedDevOrigins: ["192.168.0.10:3000", "localhost:3000"],

//       images: {
//     remotePatterns: [
//       {
//         protocol: "https",
//         hostname: "lh3.googleusercontent.com",
//       },
//     ],
//   },
 
// };
// export default nextConfig;

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.0.7"],
  serverExternalPackages: ["pdfjs-dist"],
  outputFileTracingIncludes: {
    "/api/preview": [
      "./node_modules/pdfjs-dist/package.json",
      "./node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs",
      "./node_modules/pdfjs-dist/{cmaps,iccs,standard_fonts,wasm}/**/*",
      "./node_modules/@napi-rs/canvas/**/*",
      "./node_modules/@napi-rs/canvas-*/**/*",
    ],
  },

  images: {
    formats: ["image/avif", "image/webp"],  // ← sirf ye line add ki
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
    ],
  },
};

export default nextConfig;
