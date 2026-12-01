import type { NextConfig } from "next";

// Сайт полностью клиентский, поэтому собирается в статику: так он работает
// и на Vercel, и на GitHub Pages (где проект живёт по адресу /kin-tzolkin,
// для чего нужен basePath).
const isPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  output: "export",
  basePath: isPages ? "/kin-tzolkin" : undefined,
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
