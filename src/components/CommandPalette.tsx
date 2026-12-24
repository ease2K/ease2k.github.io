import { Command } from "cmdk";
import { useEffect, useRef, useState } from "react";

const destinations = [
  ["", "首页", "Home"],
  ["projects", "项目", "Projects"],
  ["cp", "竞赛", "Contests"],
  ["lab", "实验室", "Lab"],
  ["about", "关于我", "About"],
  ["resume", "简历", "Résumé"],
  ["projects/ease2k-life", "ease2k-Life", "ease2k-Life"],
  ["projects/blog", "博客项目", "Blog project"],
  ["lab/sort", "排序可视化", "Sorting"],
  ["lab/path", "网格寻路", "Pathfinding"],
  ["lab/vouchers", "抢券模拟", "Voucher rush"],
] as const;

export default function CommandPalette({ cn }: { cn: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const label = (zh: string, en: string) => cn ? zh : en;

  useEffect(() => {
    const open = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      if ((event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) || event.key === "/") {
        event.preventDefault();
        if (!dialog.current?.open) dialog.current?.showModal();
        requestAnimationFrame(() => dialog.current?.querySelector("input")?.focus());
      }
      if (event.key === "Escape" && dialog.current?.open) dialog.current.close();
    };
    window.addEventListener("keydown", open);
    return () => window.removeEventListener("keydown", open);
  }, []);

  function navigate(path: string) {
    window.location.href = (cn ? "/zh/" : "/") + (path ? path + "/" : "");
  }

  return <>
    <button className="palette-trigger" aria-keyshortcuts="Control+K Meta+K /" onClick={() => {
      dialog.current?.showModal();
      requestAnimationFrame(() => dialog.current?.querySelector("input")?.focus());
    }}>
      <span aria-hidden="true">⌕</span>{label("搜索", "Search")}<kbd>⌘ K</kbd>
    </button>
    <dialog ref={dialog} className="site-palette" aria-label={label("快捷导航", "Quick navigation")}
      onClose={() => setQuery("")} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <Command label={label("搜索页面和操作", "Search pages and actions")} loop>
        <div className="palette-input-row"><span aria-hidden="true">⌕</span><Command.Input autoFocus value={query} onValueChange={setQuery}
          placeholder={label("搜索页面或实验…", "Search pages or experiments…")} /></div>
        <Command.List>
          <Command.Empty>{label("没有匹配的页面", "No matching pages")}</Command.Empty>
          <Command.Group heading={label("页面", "Pages")}>
            {destinations.map(([path, zh, en]) => <Command.Item key={path} value={en + " " + zh}
              onSelect={() => navigate(path)}>{label(zh, en)}</Command.Item>)}
          </Command.Group>
          <Command.Group heading={label("快捷操作", "Actions")}>
            <Command.Item value="theme color mode" onSelect={() => {
              dialog.current?.close();
              document.querySelector<HTMLButtonElement>("#theme")?.click();
            }}>{label("切换主题", "Cycle theme")}</Command.Item>
            <Command.Item value="email contact" onSelect={() => navigate("about")}>{label("查看联系方式", "View contact details")}</Command.Item>
          </Command.Group>
        </Command.List>
        <div className="palette-footer">↑↓ {label("选择", "Select")}　↵ {label("打开", "Open")}　Esc {label("关闭", "Close")}</div>
      </Command>
    </dialog>
  </>;
}
