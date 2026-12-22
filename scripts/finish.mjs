import { chromium } from "playwright-core";
import { copyFile, readdir, writeFile } from "node:fs/promises";
const site = "https://ease2k.github.io";
// 保留旧的中文入口，并让搜索引擎只索引规范 URL。
await copyFile("dist/zh/index.html", "dist/zh.html");
const paths = (await readdir("dist", { recursive: true }))
  .filter((p) => p === "index.html" || p.endsWith("/index.html"))
  .map((p) => "/" + p.slice(0, -10))
  .sort();
await writeFile(
  "dist/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    paths.map((path) => "<url><loc>" + site + path + "</loc></url>").join("\n") +
    "\n</urlset>\n",
);
await writeFile("dist/robots.txt", "User-agent: *\nAllow: /\nSitemap: " + site + "/sitemap.xml\n");
await writeFile("dist/.nojekyll", "");
// 仅从本地构建目录读取资源。使用正式域名作为基址，PDF 内项目链接可直接访问。
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== site) return route.abort();
    return route.fulfill({ path: "dist" + url.pathname + (url.pathname.endsWith("/") ? "index.html" : "") });
  });
  for (const lang of ["en", "zh"]) {
    await page.goto(site + (lang === "zh" ? "/zh" : "") + "/resume/");
    await page.locator(".resume").waitFor();
    await page.evaluate(() => document.fonts.ready);
    const pdf = await page.pdf({
      preferCSSPageSize: true,
      printBackground: true,
    });
    // 中英文下载版均使用审核过的一页 PDF，避免网页打印覆盖定稿。
    await copyFile("public/ease2K-" + lang + ".pdf", "dist/ease2K-" + lang + ".pdf");
    if (pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)?.length !== 1)
      throw Error(lang + " 网页简历需控制在一页内");
  }
} finally {
  await browser.close();
}
