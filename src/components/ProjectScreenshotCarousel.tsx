import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";

export default function ProjectScreenshotCarousel({ cn }: { cn: boolean }) {
  const [viewport, api] = useEmblaCarousel({ loop: false, align: "start" });
  const [selected, setSelected] = useState(0);
  const onSelect = useCallback(() => setSelected(api?.selectedScrollSnap() ?? 0), [api]);
  useEffect(() => {
    if (!api) return;
    api.on("select", onSelect);
    return () => { api.off("select", onSelect); };
  }, [api, onSelect]);
  const slides = cn ? [
    ["/assets/blog-home-p2.png", "博客首页"],
    ["/assets/blog-changelog-p2.png", "博客更新日志"],
  ] : [
    ["/assets/blog-home-p2.png", "Blog homepage"],
    ["/assets/blog-changelog-p2.png", "Blog changelog"],
  ];
  return <figure className="project-carousel">
    <div className="carousel-viewport" ref={viewport}>
      <div className="carousel-track">{slides.map(([src, alt]) => <div className="carousel-slide" key={src}>
        <img src={src} alt={alt} width="1280" height="900" loading="lazy" />
      </div>)}</div>
    </div>
    <div className="carousel-controls">
      <button aria-label={cn ? "上一张截图" : "Previous screenshot"} disabled={!selected} onClick={() => api?.scrollPrev()}>‹</button>
      <span aria-live="polite">{selected + 1} / {slides.length}</span>
      <button aria-label={cn ? "下一张截图" : "Next screenshot"} disabled={selected === slides.length - 1} onClick={() => api?.scrollNext()}>›</button>
      <div className="carousel-dots">{slides.map(([, alt], index) => <button key={alt} aria-label={alt}
        aria-current={selected === index ? "true" : undefined} onClick={() => api?.scrollTo(index)} />)}</div>
    </div>
    <figcaption>{cn ? "博客首页与更新日志 · 可拖动或使用按钮切换" : "Blog homepage and changelog · Drag or use the controls"}</figcaption>
  </figure>;
}
