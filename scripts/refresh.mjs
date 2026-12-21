import { writeFile } from "node:fs/promises";
const blog = "https://eas1ng-ease2k.cn";
async function fetchData(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw Error(url + " " + response.status);
  return response;
}
// 只保留公开文章的标题和路由，正文及其他字段不会进入站点。
const { entries } = await (await fetchData(blog + "/api/index")).json();
const articles = entries
  .filter((e) => e.kind === "article" && /^[\w-]+$/.test(e.id) && e.visibility !== "private")
  .map(({ title, enTitle, id, date, section }) => ({
    id,
    title,
    enTitle: enTitle || "",
    date: new Date(date).toISOString(),
    cp: section === "competitions",
  }))
  .sort((a, b) => b.date.localeCompare(a.date));
const { codeforces, atcoder } = await (await fetchData(blog + "/api/ratings")).json();
function history(platform) {
  return platform.history.map(({ date, rating, rank, name }) => ({
    date: date.slice(0, 10),
    rating,
    rank,
    name,
  }));
}
// 读取未登录访客可见的贡献等级。模板变动时中止刷新，保留上一次完整快照。
const html = await (await fetchData("https://github.com/users/ease2K/contributions")).text();
const days = [...html.matchAll(/data-date="([0-9-]+)"[^>]*?data-level="([0-4])"/g)]
  .map((m) => [m[1], Number(m[2])])
  .sort((a, b) => a[0].localeCompare(b[0]));
const cf = history(codeforces),
  ac = history(atcoder);
if (!articles.length || !cf.length || !ac.length || days.length < 350) throw Error("公开数据不完整");
await writeFile("src/data/feed.json", JSON.stringify({ articles, cf, ac, days }, null, 2) + "\n");
