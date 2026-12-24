import NumberFlow from "@number-flow/react";
import { useRef, useLayoutEffect, useEffect, useMemo, useState } from "react";
import { sortFrames, search, vouchers, cells } from "../lab";

// 库存读数保留可复制的原始文本，滚动效果只作用于变动的数字。
function StockValue({ value, animate }: { value: number; animate: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const previous = useRef(value);
  useLayoutEffect(() => {
    const delta = value - previous.current;
    previous.current = value;
    if (!animate || !delta || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const motion = ref.current?.animate([
      { transform: `translateY(${Math.sign(delta) * 6}px)`, opacity: .5 },
      { transform: "none", opacity: 1 },
    ], { duration: 165, easing: "ease-out" });
    return () => motion?.cancel();
  }, [animate, value]);
  return <span ref={ref} style={{ display: "inline-block" }}>{value}</span>;
}

export default function Experiment({ cn, id }: { cn: boolean; id: string }) {
  const t = (a: string, b: string) => (cn ? a : b);
  const sort = id === "sort",
    map = id === "path";
  const [values, setValues] = useState([7, 3, 11, 1, 8, 4, 10, 5, 12, 2, 9, 6]);
  const [walls, setWalls] = useState([3, 15, 27, 39, 51, 30, 42, 54, 66, 78, 32, 33, 34, 58, 70]);
  const [alt, setAlt] = useState(false),
    [step, setStep] = useState(0),
    [run, setRun] = useState(false);
  const [delay, setDelay] = useState(200);
  const [stock, setStock] = useState(100),
    [users, setUsers] = useState(1000),
    [batch, setBatch] = useState(50);
  const [retry, setRetry] = useState(true);
  const frames = useMemo(() => sortFrames(values, alt), [values, alt]);
  const { visited, path } = useMemo(() => search(walls, alt), [walls, alt]);
  const orders = useMemo(() => vouchers(stock, users, batch, retry), [stock, users, batch, retry]);
  const end = sort ? frames.length - 1 : map ? visited.length : orders.length - 1;
  // 高速播放直接显示当前帧，避免数值动画追赶算法。
  const count = (value: number) => <NumberFlow value={value} animated={!run || delay >= 200}
    transformTiming={{ duration: 170, easing: "ease-out" }} format={{ useGrouping: false }} />;
  const done = step === end;
  const frame = frames[sort ? step : 0],
    stats = orders[id === "vouchers" ? step : 0];
  function reset() {
    setRun(false);
    setStep(0);
  }
  // 改参数、暂停和离开页面都取消旧计时器，避免越过最后一帧。
  useEffect(() => {
    if (!run || done) return;
    const timer = setTimeout(() => setStep(step + 1), delay);
    return () => clearTimeout(timer);
  }, [run, step, delay, done]);
  useEffect(() => {
    const pause = () => {
      if (document.hidden) setRun(false);
    };
    document.addEventListener("visibilitychange", pause);
    return () => document.removeEventListener("visibilitychange", pause);
  }, []);
  const range = (label: string, value: number, set: (n: number) => void, max: number, by: number) => (
    <label>
      {label} <b>{value}</b>
      <input
        type="range"
        min={by}
        max={max}
        step={by}
        value={value}
        onChange={(e) => {
          reset();
          set(Number(e.target.value));
        }}
      />
    </label>
  );
  return (
    <section className="experiment">
      {sort || map ? (
        <div className="controls">
          <select
            aria-label={t("算法", "Algorithm")}
            value={Number(alt)}
            onChange={(e) => {
              reset();
              setAlt(e.target.value === "1");
            }}
          >
            <option value="0">
              {sort ? t("冒泡排序", "Bubble sort") : t("广度优先 BFS", "Breadth-first search")}
            </option>
            <option value="1">
              {sort ? t("插入排序", "Insertion sort") : t("深度优先 DFS", "Depth-first search")}
            </option>
          </select>
          <button
            onClick={() => {
              reset();
              if (map) setWalls([]);
              else {
                const v = [...values];
                for (let i = v.length - 1; i > 0; i--) {
                  const j = Math.floor(Math.random() * (i + 1));
                  [v[i], v[j]] = [v[j], v[i]];
                }
                setValues(v);
              }
            }}
          >
            {sort ? t("打乱", "Shuffle") : t("清空障碍", "Clear walls")}
          </button>
        </div>
      ) : (
        <div className="params">
          {range(t("库存", "Stock"), stock, setStock, 500, 10)}
          {range(t("用户", "Users"), users, setUsers, 2000, 50)}
          {range(t("每批请求", "Requests per batch"), batch, setBatch, 500, 10)}
          <label>
            <input
              type="checkbox"
              checked={retry}
              onChange={() => {
                reset();
                setRetry(!retry);
              }}
            />
            {t("每人重复提交一次", "Retry each request once")}
          </label>
        </div>
      )}
      {sort ? (
        <div className="bars">
          {frame.values.map((n, i) => (
            <div
              key={n}
              style={{ height: n * 7 + "%" }}
              className={
                done
                  ? "success"
                  : frame.active >= 0 && [frame.active, frame.active + 1].includes(i)
                    ? "marked"
                    : ""
              }
            >
              {n}
            </div>
          ))}
        </div>
      ) : map ? (
        <div className="board">
          {Array.from({ length: cells }, (_, i) => {
            const fixed = i === 0 || i === cells - 1;
            const wall = walls.includes(i);
            return (
              <button
                key={i}
                disabled={fixed}
                aria-label={t("格子 ", "Cell ") + (i + 1)}
                aria-pressed={wall}
                className={
                  wall
                    ? "wall"
                    : done && path.includes(i)
                      ? "success"
                      : visited.slice(0, step).includes(i)
                        ? "seen"
                        : ""
                }
                onClick={() => {
                  reset();
                  setWalls(wall ? walls.filter((n) => n !== i) : [...walls, i]);
                }}
              >
                {i === 0 ? "S" : fixed ? "E" : ""}
              </button>
            );
          })}
        </div>
      ) : (
        <>
          <ol className="flow">
            {(cn
              ? ["请求", "Lua 校验", "库存预留", "Streams 排队", "落单"]
              : ["Request", "Lua check", "Reserve", "Queue", "Order"]
            ).map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          <div className="stock-meter" aria-hidden="true">
            <span style={{ width: (stats.orders / stock) * 100 + "%" }}></span>
            <span style={{ width: (stats.queued / stock) * 100 + "%" }}></span>
          </div>
          <dl className="stats">
            {[
              t("已请求", "Requests"),
              t("重复拦截", "Duplicates"),
              t("库存不足", "Sold out"),
              t("剩余库存", "Left"),
              t("排队中", "Queued"),
              t("已落单", "Orders"),
            ].map((s, i) => (
              <div key={s}>
                <dt>{s}</dt>
                <dd>
                  <StockValue animate={!run || delay >= 200} value={[stats.requests, stats.duplicates, stats.empty, stats.left, stats.queued, stats.orders][i]} />
                </dd>
              </div>
            ))}
          </dl>
        </>
      )}
      <output>
        {sort
          ? <>{cn && "比较 "}{count(step)}{t(" 次 · 交换 ", " comparisons · ")}{count(frame.swaps)}{t(" 次", " swaps")}</>
          : map
            ? done
              ? path.length
                ? t(`路径长度 ${path.length - 1}`, `Path length ${path.length - 1}`)
                : t("无可达路径", "No path")
              : <>{t("点击格子设置障碍 · 已探索 ", "Click to edit walls · ")}{count(step)}{t(" 格", " explored")}</>
            : t(
                "蓝色为已落单，橙色为预留，下一批写入订单。仅为模拟。",
                "Blue shows orders, orange shows reservations settled next batch. Simulation only.",
              )}
      </output>
      <input
        type="range"
        min="0"
        max={end}
        value={step}
        aria-label={t("进度", "Progress")}
        onChange={(e) => {
          setRun(false);
          setStep(Number(e.target.value));
        }}
      />
      <div className="controls">
        <button
          className="primary"
          onClick={() => {
            if (done) setStep(0);
            setRun(done || !run);
          }}
        >
          {done ? t("重播", "Replay") : run ? t("暂停", "Pause") : t("运行", "Run")}
        </button>
        <button
          disabled={done}
          onClick={() => {
            setRun(false);
            setStep(step + 1);
          }}
        >
          {t("单步", "Step")}
        </button>
        <button onClick={reset}>{t("重置", "Reset")}</button>
        <select
          aria-label={t("速度", "Speed")}
          value={delay}
          onChange={(e) => setDelay(Number(e.target.value))}
        >
          {[400, 200, 100, 50].map((n) => (
            <option key={n} value={n}>
              {200 / n}×
            </option>
          ))}
        </select>
        <small>
          {count(step)} / {end}
        </small>
      </div>
      <p>
        {sort
          ? t(
              "橙色标出刚比较的两个数。切换算法会保留相同的初始顺序。",
              "Orange marks the last pair compared. Switching algorithms keeps the same initial order.",
            )
          : map
            ? t(
                "从 S 到 E 每步只走上下左右。BFS 能找到最短路，DFS 优先沿一条路深入。",
                "Move from S to E in four directions. BFS finds a shortest path. DFS explores one branch first.",
              )
            : t(
                "同一用户只能预留一张。每一帧都满足：剩余库存 + 排队中 + 已落单 = 初始库存。",
                "Each user can reserve once. Remaining stock, queued vouchers and placed orders always add up to the initial stock.",
              )}
      </p>
    </section>
  );
}
