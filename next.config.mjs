/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ["three"],
  output: "export", // plain files in out/, for Cloudflare Pages. The contact form is a Pages Function: functions/api/hello.js
  images: { unoptimized: true },
};

export default nextConfig;
