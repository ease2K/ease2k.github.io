// 切换语言时延续当前主题和竞赛记录展开状态。
const themeButton = document.querySelector("#theme");
const archive = document.querySelector("details");
const moon = themeButton.innerHTML;

function applyTheme(dark) {
  document.documentElement.classList.toggle("dark", dark);
  themeButton.innerHTML = dark ? "☀" : moon;
  themeButton.setAttribute("aria-pressed", String(dark));
}

themeButton.addEventListener("click", () => {
  const dark = !document.documentElement.classList.contains("dark");
  applyTheme(dark);
  try {
    localStorage.setItem("theme", dark ? "dark" : "light");
  } catch {
    // 浏览器禁用存储时只切换当前页面。
  }
});

try {
  applyTheme(localStorage.getItem("theme") === "dark");
  archive.open = sessionStorage.getItem("contests") === "open";
  document.querySelector("#language").addEventListener("click", () => {
    sessionStorage.setItem("contests", archive.open ? "open" : "closed");
  });
} catch {
  // 默认使用浅色主题。
}
