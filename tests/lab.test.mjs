import { test } from "node:test";
import assert from "node:assert/strict";
import { sortFrames, search, vouchers } from "../src/lab.ts";

// 重复值和逆序输入均应排好，第一帧不随交换而改变。
test("排序快照", () => {
  for (const alt of [false, true])
    for (const input of [[3, 2, 2, 1], [1, 2], [], [5, 4, 3, 2, 1]]) {
      const frames = sortFrames(input, alt);
      assert.deepEqual(frames[0].values, input);
      assert.deepEqual(
        frames.at(-1).values,
        input.toSorted((a, b) => a - b),
      );
    }
});
test("网格最短路、断路和边界", () => {
  assert.equal(search([], false).path.length, 18);
  for (const alt of [false, true]) {
    assert.deepEqual(search([1, 12], alt).path, []);
    const { path } = search([3, 15, 27], alt);
    assert.equal(path.at(-1), 83);
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1],
        b = path[i];
      assert.equal(Math.abs((a % 12) - (b % 12)) + Math.abs(Math.floor(a / 12) - Math.floor(b / 12)), 1);
    }
  }
});
// 不同批次、重复提交及库存不足时，预留数和终态均需守恒。
test("库存守恒与去重", () => {
  for (const retry of [true, false])
    for (const size of [1, 49, 500])
      for (const stock of [0, 20, 500]) {
        const frames = vouchers(stock, 100, size, retry);
        for (const f of frames) {
          assert.equal(f.left + f.queued + f.orders, stock);
          assert.equal(f.requests, f.duplicates + f.empty + f.orders + f.queued);
        }
        const last = frames.at(-1);
        assert.equal(last.orders, Math.min(stock, 100));
        assert.equal(last.queued, 0);
        assert.equal(last.duplicates, retry ? last.orders : 0);
      }
});
