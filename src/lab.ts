// 每帧保留独立快照，暂停和回退不会改写后面的状态。
export function sortFrames(input: number[], insertion: boolean) {
  const values = [...input];
  const frames = [{ values: [...values], active: -1, swaps: 0 }];
  let swaps = 0;
  function compare(j: number) {
    const swap = values[j] > values[j + 1];
    if (swap) {
      [values[j], values[j + 1]] = [values[j + 1], values[j]];
      swaps++;
    }
    frames.push({ values: [...values], active: j, swaps });
    return swap;
  }
  for (let i = 1; i < values.length; i++) {
    if (insertion) {
      for (let j = i - 1; j >= 0; j--) if (!compare(j)) break;
    } else {
      for (let j = 0; j < values.length - i; j++) compare(j);
    }
  }
  return frames;
}

export const cols = 12,
  cells = 84;
export function search(walls: number[], dfs: boolean) {
  const parent = new Map<number, number>([[0, -1]]);
  const frontier = [0],
    visited: number[] = [],
    path: number[] = [];
  while (frontier.length) {
    const n = (dfs ? frontier.pop() : frontier.shift())!;
    visited.push(n);
    if (n === cells - 1) {
      for (let at = n; at !== -1; at = parent.get(at)!) path.unshift(at);
      break;
    }
    // 同行才允许左右移动，避免从最右格绕到下一行。
    const next = [n - cols, n + cols];
    if (n % cols) next.push(n - 1);
    if (n % cols !== cols - 1) next.push(n + 1);
    for (const v of next) {
      if (v < 0 || v >= cells || walls.includes(v) || parent.has(v)) continue;
      parent.set(v, n);
      frontier.push(v);
    }
  }
  return { visited, path };
}

// 按批模拟同时到达的请求。每个用户最多成功一次，预留与落单分开计数。
export function vouchers(stock: number, users: number, batch: number, retry: boolean) {
  const frames = [{ left: stock, requests: 0, duplicates: 0, empty: 0, queued: 0, orders: 0 }];
  const winners = new Set<number>();
  const total = users * (retry ? 2 : 1);
  while (frames.at(-1)!.requests < total) {
    const state = { ...frames.at(-1)! };
    state.orders += state.queued;
    state.queued = 0;
    const end = Math.min(total, state.requests + batch);
    while (state.requests < end) {
      const user = Math.floor(state.requests++ / (retry ? 2 : 1));
      if (winners.has(user)) state.duplicates++;
      else if (!state.left) state.empty++;
      else {
        winners.add(user);
        state.left--;
        state.queued++;
      }
    }
    frames.push(state);
  }
  const last = frames.at(-1)!;
  if (last.queued) frames.push({ ...last, orders: last.orders + last.queued, queued: 0 });
  return frames;
}
