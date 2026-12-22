import zh from "./data/zh.json";
import en from "./data/en.json";
export const blog = "https://eas1ng-ease2k.cn";
export const slugs = ["projects/ease2k-life", "projects/blog", "projects/review", "projects/takeout"];
export const nav = ["", "projects", "cp", "lab", "about", "resume"];
export const routes = [...nav, ...slugs, "lab/sort", "lab/path", "lab/vouchers"];
export function locale(chinese: boolean) {
  const copy = chinese ? zh : en;
  const t = (cn: string, english: string) => (chinese ? cn : english);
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
  return { copy, t, name, url };
}
