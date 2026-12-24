import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

// 仅访问构建产物，不向外站发送请求。
const browser = await chromium.launch({ channel: "chrome" });
const base = "https://ease2k.github.io";
const pages = Array.from(
  readFileSync("dist/sitemap.xml", "utf8").matchAll(/<loc>(.*?)<\/loc>/g),
  (m) => m[1],
);
assert.equal(pages.length, 26);
try {
  const page = await browser.newPage();
  const errors = [];
  page.setDefaultTimeout(5000);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  function local(url) {
    const path = new URL(url).pathname;
    return "dist" + path + (path.endsWith("/") ? "index.html" : "");
  }
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== base || !existsSync(local(url))) {
      errors.push(url.href);
      return route.abort();
    }
    return route.fulfill({ path: local(url) });
  });
  // 从手机切换到桌面时恢复全部入口，关闭菜单后焦点回到触发器。
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(base + "/");
  const toggle = page.locator(".nav-extra summary");
  const secondary = page.locator(".nav-extra a").first();
  assert.equal(await secondary.isVisible(), false);
  await toggle.click();
  await secondary.waitFor();
  await page.keyboard.press("Escape");
  assert.equal(await secondary.isVisible(), false);
  assert(await toggle.evaluate(el => el === document.activeElement));
  await page.setViewportSize({ width: 1280, height: 800 });
  await secondary.waitFor();
  assert.equal(await toggle.isVisible(), false);
  for (const width of [1280, 390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({
      reducedMotion: width === 320 ? "reduce" : "no-preference",
      colorScheme: width === 390 ? "dark" : "light",
    });
    for (const url of [...pages, base + "/zh.html"]) {
      await page.goto(url);
      const issues = await page.evaluate(() => {
        const issues = [];
        if (document.documentElement.scrollWidth > innerWidth) issues.push("overflow");
        if (document.querySelectorAll("h1").length !== 1) issues.push("heading");
        if (document.querySelectorAll("header [aria-current]").length !== 1) issues.push("navigation");
        if (matchMedia("(prefers-reduced-motion: reduce)").matches && document.getAnimations().length)
          issues.push("motion");
        return issues;
      });
      assert.deepEqual(issues, [], width + " " + url + " " + issues);
      const links = await page.evaluate(() =>
        [...document.querySelectorAll("a[href],img[src]")].map((e) => e.href || e.src),
      );
      for (const link of links) if (link.startsWith(base)) assert(existsSync(local(link)), link);
      const language = await page.locator("#language").getAttribute("href");
      assert.equal(
        language,
        url.endsWith("/zh.html")
          ? "/"
          : url.startsWith(base + "/zh/")
            ? url.slice(base.length + 3)
            : "/zh" + url.slice(base.length),
      );
    }
    console.log(width, "px OK");
  }
  await page.goto(base + "/zh/projects/");
  await page.click('[data-filter="2"]');
  assert.equal(await page.locator("article:visible").count(), 2);
  await page.click('[data-filter="0"]');
  assert.equal(await page.locator("article:visible").count(), 4);
  await page.click("#theme");
  await page.click("#theme");
  await page.click("#language");
  assert.equal(await page.getAttribute("html", "data-theme"), "dark");
  // 验证键盘可逐日查看，且提示不会阻挡后续操作。
  await page.goto(base + "/zh/");
  const lastDay = page.locator(".heat span").last();
  await lastDay.focus();
  await lastDay.press("ArrowUp");
  await page.waitForSelector(".point-hint");
  assert.equal(await page.locator(".point-hint").innerText(), await page.locator(".heat :focus").getAttribute("data-point"));
  await page.keyboard.press("Escape");
  assert(await page.locator(".point-hint").isHidden());
  await page.goto(base + "/cp/");
  await page.locator("circle").first().focus();
  assert.equal(await page.locator(".charts strong").first().innerText(), await page.locator("circle").first().getAttribute("data-rating"));
  assert.match(await page.locator("output").first().innerText(), /\d{4}-\d{2}-\d{2}/);
  for (const name of ["sort", "path", "vouchers"]) {
    await page.goto(base + "/zh/lab/" + name + "/");
    await page.waitForSelector("astro-island:not([ssr])");
    const bar = page.locator(".experiment > input");
    await page.getByText("单步", { exact: true }).click();
    assert.equal(await bar.inputValue(), "1");
    await page.click(".primary");
    await page.waitForTimeout(300);
    await page.click(".primary");
    assert(Number(await bar.inputValue()) >= 2);
    await page.getByText("重置", { exact: true }).click();
    assert.equal(await bar.inputValue(), "0");
    if (name === "path") {
      await page.locator(".board button").nth(1).click();
      await page.locator(".board button").nth(12).click();
    }
    await bar.press("End");
    if (name === "sort")
      assert.deepEqual(
        await page.locator(".bars div").allTextContents(),
        Array.from({ length: 12 }, (_, i) => String(i + 1)),
      );
    if (name === "path") assert.equal(await page.locator("output").innerText(), "无可达路径");
    if (name === "vouchers")
      assert.deepEqual(await page.locator("dd").allTextContents(), ["2000", "100", "1800", "0", "0", "100"]);
  }
  assert.deepEqual(errors, []);
  console.log("Navigation, filters, ratings, experiments OK");
} finally {
  await browser.close();
}
