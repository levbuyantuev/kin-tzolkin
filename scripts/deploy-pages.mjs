// Публикация статической сборки в ветку gh-pages.
//
// GitHub Actions в этот репозиторий пушить нельзя (у токена нет права
// workflow), поэтому сборка делается локально, а готовые файлы уходят
// в ветку gh-pages, откуда GitHub Pages их и раздаёт.
//
// Запуск: npm run deploy:pages

import { spawnSync } from "node:child_process";
import { copyFileSync } from "node:fs";
import ghpages from "gh-pages";

function build() {
  // basePath /kin-tzolkin нужен только для Pages: проект живёт в подпапке.
  const result = spawnSync("npm", ["run", "build"], {
    stdio: "inherit",
    shell: true,
    env: { ...process.env, GITHUB_PAGES: "true" },
  });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

function publish() {
  // Vercel читает vercel.json из собираемой ветки, поэтому правило
  // «не собирать gh-pages» должно лежать и в самой ветке.
  copyFileSync("vercel.json", "out/vercel.json");

  return new Promise((resolve, reject) => {
    ghpages.publish(
      "out",
      {
        branch: "gh-pages",
        nojekyll: true,
        message: "deploy: GitHub Pages",
      },
      (error) => (error ? reject(error) : resolve()),
    );
  });
}

build();
await publish();
console.log("\nОпубликовано: https://levbuyantuev.github.io/kin-tzolkin/");
