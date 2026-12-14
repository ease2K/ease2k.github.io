// 主题按“自动、白天、黑夜”循环，系统设置变化时仅在自动模式下跟随。
const themeButton = document.querySelector("#theme");
const archive = document.querySelector("details");
const moon = themeButton.innerHTML;
const themeColor = document.querySelector('meta[name="theme-color"]');
const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
const isChinese = document.documentElement.lang.toLowerCase().startsWith("zh");
let currentMode = "auto";

function applyTheme(mode) {
  currentMode = mode;
  const dark = mode === "dark" || (mode === "auto" && systemTheme.matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  themeButton.innerHTML = mode === "dark" ? "☀" : mode === "light" ? moon : "◐";
  const labels = isChinese ? ["当前为自动主题", "当前为浅色主题", "当前为深色主题"] : ["Current theme: automatic", "Current theme: light", "Current theme: dark"];
  const titles = isChinese ? ["自动主题", "浅色主题", "深色主题"] : ["Automatic theme", "Light theme", "Dark theme"];
  const modeIndex = mode === "auto" ? 0 : mode === "light" ? 1 : 2;
  themeButton.setAttribute("aria-label", labels[modeIndex]);
  themeButton.setAttribute("title", titles[modeIndex]);
  themeButton.setAttribute("aria-pressed", String(mode === "dark"));
  themeColor?.setAttribute("content", dark ? "#15171c" : "#ffffff");
}

themeButton.addEventListener("click", () => {
  const mode = currentMode === "auto" ? "light" : currentMode === "light" ? "dark" : "auto";
  applyTheme(mode);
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
  archive.open = sessionStorage.getItem("contests") === "open";
  document.querySelector("#language").addEventListener("click", () => {
    sessionStorage.setItem("contests", archive.open ? "open" : "closed");
  });
} catch {
  // 存储不可用时仍然按系统主题显示。
  applyTheme("auto");
}
