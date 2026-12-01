// Публикация статической сборки в ветку gh-pages.
//
// GitHub Actions в этот репозиторий пушить нельзя (у токена нет права
// workflow), поэтому сборка делается локально, а готовые файлы уходят
// в ветку gh-pages, откуда GitHub Pages их и раздаёт.
//
// Запуск: npm run deploy:pages

import { spawnSync } from "node:child_process";

function run(command, args, env = {}) {
  const result = spawnSync(command, args, {
    stdio: "inherit",
    shell: true,
    env: { ...process.env, ...env },
  });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

// basePath /kin-tzolkin нужен только для Pages: проект живёт в подпапке.
run("npm", ["run", "build"], { GITHUB_PAGES: "true" });

run("npx", [
  "--no-install",
  "gh-pages",
  "-d",
  "out",
  "-b",
  "gh-pages",
  "--nojekyll",
  "-m",
  "deploy: GitHub Pages",
]);
