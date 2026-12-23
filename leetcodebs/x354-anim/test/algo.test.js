// 零依赖自检：node leetcodebs/x354-anim/test/algo.test.js
// 加载浏览器端同款经典脚本（它们把 API 挂到 globalThis.X354），对照独立的暴力解做随机对拍。
'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');

['data.js', 'notes.js', 'algo.js'].forEach((file) => require(path.join(__dirname, '..', 'js', file)));
const { data, algo } = globalThis.X354;

// 可复现的伪随机数（mulberry32）
function createRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randomEnvelopes(rand, n, maxValue) {
  return Array.from({ length: n }, () => [
    1 + Math.floor(rand() * maxValue),
    1 + Math.floor(rand() * maxValue),
  ]);
}

// 独立写法：链上相邻两个必须「宽、高都严格增大」
function isValidChain(items, chain) {
  return chain.every((index, k) => {
    if (k === 0) return true;
    const inner = items[chain[k - 1]];
    const outer = items[index];
    return inner.w < outer.w && inner.h < outer.h;
  });
}

const results = [];
function test(name, fn) {
  try {
    fn();
    results.push(true);
    console.log(`  PASS  ${name}`);
  } catch (err) {
    results.push(false);
    console.log(`  FAIL  ${name}\n        ${String(err.message).split('\n').join('\n        ')}`);
  }
}

const EX1 = [[5, 4], [6, 4], [6, 7], [2, 3]];
const EX2 = [[1, 1], [1, 1], [1, 1]];
const SAME_WIDTH = [[1, 1], [1, 2], [1, 3], [1, 4]];

console.log('data.parseInput');
test('支持 [[5,4],[6,4]] / 空格 / 换行 三种写法', () => {
  assert.deepEqual(data.parseInput('[[5,4],[6,4],[6,7],[2,3]]'), { ok: true, envelopes: EX1 });
  assert.deepEqual(data.parseInput('5,4 6,4\n6,7 2 3'), { ok: true, envelopes: EX1 });
  assert.deepEqual(data.parseInput('5 4\n6 4\n6 7\n2 3'), { ok: true, envelopes: EX1 });
});
test('非法输入给出明确错误而不是抛异常', () => {
  assert.equal(data.parseInput('').ok, false);
  assert.equal(data.parseInput('5,4,6').ok, false);
  assert.equal(data.parseInput('0,4').ok, false);
  assert.equal(data.parseInput('-1,4').ok, false);
  assert.equal(data.parseInput('a,b').ok, false);
  assert.equal(data.parseInput('2.5,4').ok, false);
  assert.equal(data.parseInput('100001,4').ok, false);
  const tooMany = Array.from({ length: data.MAX_ANIM_N + 1 }, () => '1,1').join(' ');
  assert.equal(data.parseInput(tooMany).ok, false);
  const justEnough = Array.from({ length: data.MAX_ANIM_N }, () => '1,1').join(' ');
  assert.equal(data.parseInput(justEnough).ok, true);
});
test('randomSet 的个数与取值都在动画友好范围内', () => {
  for (let seed = 0; seed < 200; seed += 1) {
    const envelopes = data.randomSet(seed);
    assert.ok(envelopes.length >= 6 && envelopes.length <= 12, `个数 ${envelopes.length}`);
    envelopes.forEach(([w, h]) => assert.ok(w >= 1 && w <= 9 && h >= 1 && h <= 9));
  }
});
test('formatEnvelopes 与 parseInput 互为逆操作', () => {
  assert.deepEqual(data.parseInput(data.formatEnvelopes(EX1)), { ok: true, envelopes: EX1 });
});
test('randomEnvelopes 同种子可复现，取值在范围内', () => {
  const a = data.randomEnvelopes(8, 9, 7);
  const b = data.randomEnvelopes(8, 9, 7);
  assert.deepEqual(a, b);
  assert.equal(a.length, 8);
  a.forEach(([w, h]) => {
    assert.ok(w >= 1 && w <= 9 && h >= 1 && h <= 9);
  });
});

console.log('data.sortItems');
test('desc：w 不递减；同 w 时 h 严格递减；是原数组的排列', () => {
  const rand = createRandom(11);
  for (let round = 0; round < 300; round += 1) {
    const items = data.toItems(randomEnvelopes(rand, 12, 4));
    const sorted = data.sortItems(items, 'desc');
    assert.deepEqual(sorted.map((it) => it.id).sort(), items.map((it) => it.id).sort());
    sorted.forEach((it, k) => {
      if (k === 0) return;
      const prev = sorted[k - 1];
      assert.ok(prev.w <= it.w);
      if (prev.w === it.w) assert.ok(prev.h >= it.h, '同宽时高度应不递增（完全相同的信封可以相邻）');
    });
  }
});
test('排序不修改原数组（返回新数组）', () => {
  const items = data.toItems(EX1);
  const before = JSON.stringify(items);
  data.sortItems(items, 'desc');
  data.sortItems(items, 'asc');
  assert.equal(JSON.stringify(items), before);
});

console.log('独立解法');
test('solveBruteForce 三个官方/反例答案正确', () => {
  assert.equal(algo.solveBruteForce(EX1), 3);
  assert.equal(algo.solveBruteForce(EX2), 1);
  assert.equal(algo.solveBruteForce(SAME_WIDTH), 1);
});
test('solveDescending（x354.cpp 的算法）与暴力解一致', () => {
  const rand = createRandom(23);
  for (let round = 0; round < 3000; round += 1) {
    const envelopes = randomEnvelopes(rand, 1 + Math.floor(rand() * 9), 5);
    assert.equal(algo.solveDescending(envelopes), algo.solveBruteForce(envelopes), JSON.stringify(envelopes));
  }
});

console.log('algo.buildGreedySteps（方法二：贪心 + 二分）');
[true, false].forEach((binary) => {
  test(`binary=${binary}：每一步 f 严格递增、每条链合法、最终答案 = 暴力解`, () => {
    const rand = createRandom(97);
    for (let round = 0; round < 1500; round += 1) {
      const envelopes = randomEnvelopes(rand, 1 + Math.floor(rand() * 10), 6);
      const items = data.sortItems(data.toItems(envelopes), 'desc');
      const steps = algo.buildGreedySteps({ items, rawItems: items }, { binary, lead: true });
      steps.forEach((step, k) => {
        assert.equal(Object.isFrozen(step), true, `step ${k} 应为不可变快照`);
        assert.equal(Object.isFrozen(step.f), true, `step ${k}: f 数组本身也应冻结`);
        if (k > 0) assert.ok(step.compares >= steps[k - 1].compares, '比较次数不应回退');
        step.f.forEach((entry, j) => {
          if (j > 0) assert.ok(step.f[j - 1].value < entry.value, `step ${k}: f 应严格递增`);
          assert.equal(entry.chain.length, j + 1, `step ${k}: f[${j}] 的链长应为 ${j + 1}`);
          assert.ok(isValidChain(items, entry.chain), `step ${k}: f[${j}] 的链应合法`);
        });
      });
      const last = steps[steps.length - 1];
      assert.equal(last.kind, 'done');
      assert.equal(last.answer, algo.solveBruteForce(envelopes), JSON.stringify(envelopes));
      assert.equal(last.layout, 'sorted');
    }
  });
});
test('lead=true：前两步是「原始顺序」和「排序后」', () => {
  const rawItems = data.toItems(EX1);
  const items = data.sortItems(rawItems, 'desc');
  const steps = algo.buildGreedySteps({ items, rawItems }, { lead: true });
  assert.equal(steps[0].layout, 'raw');
  assert.equal(steps[1].layout, 'sorted');
  assert.equal(steps[0].code, 'sort');
  assert.equal(steps[1].code, 'cmp');
  const noLead = algo.buildGreedySteps({ items, rawItems });
  assert.ok(noLead.every((step) => step.layout === 'sorted'));
});
test('示例 1 的关键步骤：[6,4] 会替换 f[1]，最终 f = [3,4,7]，答案 3', () => {
  const rawItems = data.toItems(EX1);
  const items = data.sortItems(rawItems, 'desc');
  assert.deepEqual(items.map((it) => [it.w, it.h]), [[2, 3], [5, 4], [6, 7], [6, 4]]);
  const steps = algo.buildGreedySteps({ items, rawItems }, { binary: true });
  const replaces = steps.filter((step) => step.kind === 'replace');
  assert.equal(replaces.length, 1);
  assert.equal(replaces[0].changed, 1);
  const last = steps[steps.length - 1];
  assert.deepEqual(last.f.map((entry) => entry.value), [3, 4, 7]);
  assert.equal(last.answer, 3);
  assert.deepEqual(last.chain, [0, 1, 2]); // [2,3] → [5,4] → [6,7]
});
test('二分步骤的 lo/hi 区间逐步收缩且不越界', () => {
  const rand = createRandom(5);
  for (let round = 0; round < 300; round += 1) {
    const envelopes = randomEnvelopes(rand, 12, 20);
    const items = data.sortItems(data.toItems(envelopes), 'desc');
    const steps = algo.buildGreedySteps({ items, rawItems: items }, { binary: true });
    let current = { i: null };
    let window = null;
    steps.forEach((step) => {
      if (step.kind === 'pick') current = { i: step.i };
      if (step.kind === 'needReplace') current = { i: step.i, chain: step.chain };
      if (step.kind === 'binInit') window = null;
      if (!['binInit', 'binStep', 'binMove', 'binFound', 'replace'].includes(step.kind)) return;
      assert.equal(step.i, current.i, '二分期间当前元素 i 不应丢失');
      if (step.kind !== 'replace') {
        assert.deepEqual(step.chain, current.chain, '二分期间应一直展示「num 将接在哪条链后面」');
      } else {
        assert.deepEqual(step.chain, [...current.chain, step.i], 'replace 之后链的末尾应是 num 所在的信封');
      }
      assert.ok(step.lo <= step.hi && step.lo >= 0 && step.hi <= step.f.length - 1);
      if (step.kind === 'binStep') {
        // 「取 mid 并比较」这一步区间还没动，mid 必须是当前区间的中点
        assert.equal(step.mid, Math.floor((step.lo + step.hi) / 2));
        assert.equal(step.hi - step.lo, window, '取 mid 时区间不应变化');
      }
      if (step.kind === 'binMove') {
        // 移动 lo/hi 之后区间必须严格收缩，否则二分会死循环
        assert.ok(step.hi - step.lo < window, '区间应严格收缩');
        assert.equal(step.code, step.loMoved ? 'binLo' : 'binHi');
      }
      window = step.hi - step.lo;
    });
  }
});
test('贪心的比较次数远少于 O(n²) DP（n=16 随机数据）', () => {
  const rand = createRandom(31);
  for (let round = 0; round < 50; round += 1) {
    const envelopes = randomEnvelopes(rand, 16, 1000);
    const items = data.sortItems(data.toItems(envelopes), 'desc');
    const greedy = algo.buildGreedySteps({ items, rawItems: items }).at(-1).compares;
    const dp = algo.buildDpSteps({ items, rawItems: items }).at(-1).compares;
    assert.equal(dp, 120);
    assert.ok(greedy <= 16 * 5, `贪心比较次数 ${greedy} 应约为 n log n`);
    assert.ok(greedy < dp);
  }
});

console.log('algo.buildDpSteps（方法一：O(n²) DP）');
test('每步 f[i] ≥ 1；比较次数 = n(n-1)/2；最终答案 = max(f) = 暴力解', () => {
  const rand = createRandom(41);
  for (let round = 0; round < 800; round += 1) {
    const n = 1 + Math.floor(rand() * 10);
    const envelopes = randomEnvelopes(rand, n, 6);
    const items = data.sortItems(data.toItems(envelopes), 'desc');
    const steps = algo.buildDpSteps({ items, rawItems: items });
    steps.forEach((step) => {
      assert.equal(Object.isFrozen(step), true, 'DP 步骤应为不可变快照');
      assert.equal(Object.isFrozen(step.f) && Object.isFrozen(step.from), true, 'DP 快照里的 f / from 数组也应冻结');
      step.f.forEach((value) => assert.ok(Number.isInteger(value) && value >= 1));
    });
    const last = steps.at(-1);
    assert.equal(last.kind, 'done');
    assert.equal(last.compares, (n * (n - 1)) / 2);
    assert.equal(last.answer, Math.max(...last.f));
    assert.equal(last.answer, algo.solveBruteForce(envelopes), JSON.stringify(envelopes));
    assert.ok(isValidChain(items, last.chain));
    assert.equal(last.chain.length, last.answer);
  }
});
test('示例 1 的 f 数组为 [1,2,3,2]', () => {
  const rawItems = data.toItems(EX1);
  const items = data.sortItems(rawItems, 'desc');
  const last = algo.buildDpSteps({ items, rawItems: items }).at(-1);
  assert.deepEqual(last.f, [1, 2, 3, 2]);
  assert.equal(last.answer, 3);
});

console.log('错误处理');
test('空输入时步骤生成器抛出带说明的错误', () => {
  const empty = { items: [], rawItems: [] };
  assert.throws(() => algo.buildGreedySteps(empty), /至少/);
  assert.throws(() => algo.buildDpSteps(empty), /至少/);
  assert.throws(() => algo.solveBruteForce([]), /至少/);
});

const failed = results.filter((ok) => !ok).length;
console.log(`\n${results.length - failed}/${results.length} 通过${failed ? `，${failed} 个失败` : ''}`);
process.exit(failed ? 1 : 0);
