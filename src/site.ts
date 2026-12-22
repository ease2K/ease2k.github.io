import zh from "./data/zh.json";
import en from "./data/en.json";
export const blog = "https://eas1ng-ease2k.cn";
export const slugs = ["projects/ease2k-life", "projects/blog", "projects/review", "projects/takeout"];
export const nav = ["", "projects", "cp", "lab", "about", "resume"];
export const routes = [...nav, ...slugs, "lab/sort", "lab/path", "lab/vouchers"];
export function locale(chinese: boolean) {
  const copy = chinese ? zh : en;
  const t = (cn: string, english: string) => (chinese ? cn : english);
  // 首页简介与分享摘要共用，完整经历放在个人档案中。
  const homeBio = t(
    "我在华中农业大学读计算机，主要用 Java 和 React 开发多商户本地生活平台 ease2k-Life 和个人博客。",
    "I study computer science at Huazhong Agricultural University. I use Java and React to build ease2k-Life, a local commerce platform, and my personal blog.",
  );
  const titles = [
    t("首页", "Home"),
    t("项目", "Projects"),
    t("竞赛", "Contests"),
    t("实验室", "Lab"),
    t("关于我", "About"),
    t("简历", "Résumé"),
    ...copy.projects.map((p) => p.name),
    t("排序可视化", "Sorting"),
    t("网格寻路", "Pathfinding"),
    t("抢券模拟", "Voucher rush"),
  ];
  const name = (key: string) => titles[routes.indexOf(key)];
  const url = (key: string, cn = chinese) => (cn ? "/zh/" : "/") + (key ? key + "/" : "");
  return { copy, t, name, url, homeBio };
}
