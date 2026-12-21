// 主题按“自动、白天、黑夜”循环，系统设置变化时仅在自动模式下跟随。
const themeButton = document.querySelector("#theme");
const archive = document.querySelector("#records");
const moon = themeButton.innerHTML;
const themeColor = document.querySelector('meta[name="theme-color"]');
const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
const isChinese = document.documentElement.lang.toLowerCase().startsWith("zh");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let currentMode = "auto";

function applyTheme(mode) {
  currentMode = mode;
  const dark = mode === "dark" || (mode === "auto" && systemTheme.matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  themeButton.innerHTML = mode === "dark" ? "☀" : mode === "light" ? moon : "◐";
  const labels = isChinese
    ? ["当前为自动主题", "当前为浅色主题", "当前为深色主题"]
    : ["Current theme: automatic", "Current theme: light", "Current theme: dark"];
  const titles = isChinese
    ? ["自动主题", "浅色主题", "深色主题"]
    : ["Automatic theme", "Light theme", "Dark theme"];
  const modeIndex = mode === "auto" ? 0 : mode === "light" ? 1 : 2;
  themeButton.setAttribute("aria-label", labels[modeIndex]);
  themeButton.setAttribute("title", titles[modeIndex]);
  themeButton.setAttribute("aria-pressed", String(mode === "dark"));
  themeColor?.setAttribute("content", dark ? "#15171c" : "#ffffff");
}

themeButton.addEventListener("click", () => {
  const mode = currentMode === "auto" ? "light" : currentMode === "light" ? "dark" : "auto";
  // 先记录选择，避免快速连按时旧快照覆盖最新模式。
  currentMode = mode;
  // 自动模式可能和手动模式同色，此时只更新按钮。
  const dark = mode === "dark" || (mode === "auto" && systemTheme.matches);
  if (
    document.startViewTransition &&
    !reducedMotion.matches &&
    dark !== (document.documentElement.dataset.theme === "dark")
  ) {
    const rect = themeButton.getBoundingClientRect();
    document.documentElement.style.setProperty(
      "--origin",
      `${rect.x + rect.width / 2}px ${rect.y + rect.height / 2}px`,
    );
    const root = document.documentElement;
    root.dataset.switching = mode;
    const transition = document.startViewTransition(() => applyTheme(currentMode));
    // 连续切换时浏览器会取消上一帧快照，主题更新仍会执行。
    transition.ready.catch((error) => {
      if (error.name !== "AbortError") throw error;
    });
    transition.finished.then(() => {
      if (root.dataset.switching === mode) delete root.dataset.switching;
    });
  } else {
    applyTheme(mode);
  }
  try {
    localStorage.setItem("theme", mode);
  } catch {
    // 浏览器禁用存储时只切换当前页面。
  }
});

try {
  const savedTheme = localStorage.getItem("theme");
  applyTheme(savedTheme === "light" || savedTheme === "dark" ? savedTheme : "auto");
  systemTheme.addEventListener("change", () => {
    if ((localStorage.getItem("theme") || "auto") === "auto") applyTheme("auto");
  });
  if (archive) archive.open = sessionStorage.getItem("contests") !== "closed";
  if (archive)
    document.querySelector("#language").addEventListener("click", () => {
      sessionStorage.setItem("contests", archive.open ? "open" : "closed");
    });
} catch {
  // 存储不可用时仍然按系统主题显示。
  applyTheme("auto");
}

// 滚出视口或切换标签页后暂停天空动画。
const banner = document.querySelector(".banner");
let inView = true;
function updateSky() {
  banner.toggleAttribute("data-paused", document.hidden || !inView);
}
if (banner) document.addEventListener("visibilitychange", updateSky);
if (banner && "IntersectionObserver" in window) {
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    updateSky();
  }).observe(banner);
}

const hover = matchMedia("(hover: hover) and (pointer: fine)");
for (const project of document.querySelectorAll(".projects article")) {
  project.addEventListener("pointermove", (event) => {
    if (reducedMotion.matches || !hover.matches) return;
    const rect = project.getBoundingClientRect();
    project.style.setProperty("--x", `${event.clientX - rect.left}px`);
    project.style.setProperty("--y", `${event.clientY - rect.top}px`);
  });
}

// 只在链接范围内轻微跟随，移出后由 CSS 复位。
for (const link of document.querySelectorAll("#contact a")) {
  link.addEventListener("pointermove", (event) => {
    if (reducedMotion.matches || !hover.matches) return;
    const rect = link.getBoundingClientRect();
    link.style.setProperty("--pull-x", `${(event.clientX - rect.left - rect.width / 2) * 0.08}px`);
    link.style.setProperty("--pull-y", `${(event.clientY - rect.top - rect.height / 2) * 0.14}px`);
  });
}
