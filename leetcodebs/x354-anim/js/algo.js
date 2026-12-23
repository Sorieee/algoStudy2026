// 算法与「步骤快照」生成。纯函数：输入信封，输出一步步的不可变状态，供场景渲染。
// build() 期间的 run 只是草稿，每一步对外发布的都是 Object.freeze 过的快照，可放心来回切换。
(function (ns) {
  'use strict';

  const NOTES = () => ns.notes;

  function assertNonEmpty(items, who) {
    if (!Array.isArray(items) || items.length === 0) {
      throw new Error(`${who}：至少需要 1 个信封才能生成步骤。`);
    }
  }

  /** 返回替换了 index 处元素的新数组（已冻结），不改原数组。 */
  function withAt(list, index, value) {
    const next = list.slice();
    next[index] = value;
    return Object.freeze(next);
  }

  /** 链上相邻两个必须「宽、高都严格增大」。 */
  function isChainValid(items, chain) {
    return chain.every((index, k) => k === 0 || ns.data.isStrictlyNested(items[chain[k - 1]], items[index]));
  }

  // ───────────── 独立解法：用来对拍 ─────────────

  /** 最朴素的二维 DP：f[i] 以 i 为最外层，j 能放进 i 当且仅当 w、h 都严格更小。 */
  function solveBruteForce(envelopes) {
    assertNonEmpty(envelopes, 'solveBruteForce');
    const sorted = envelopes.map(([w, h]) => [w, h]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const f = sorted.map(() => 1);
    sorted.forEach(([w, h], i) => {
      for (let j = 0; j < i; j += 1) {
        if (sorted[j][0] < w && sorted[j][1] < h) f[i] = Math.max(f[i], f[j] + 1);
      }
    });
    return Math.max(...f);
  }

  /** leetcodebs/x354.cpp 的同款算法：按高降序（同高按宽降序），从外层往里递推。 */
  function solveDescending(envelopes) {
    assertNonEmpty(envelopes, 'solveDescending');
    const sorted = envelopes.map((e) => [e[0], e[1]]).sort((a, b) => (a[1] === b[1] ? b[0] - a[0] : b[1] - a[1]));
    const n = sorted.length;
    const dp = new Array(n).fill(1);
    let answer = 1;
    for (let i = 0; i < n; i += 1) {
      for (let j = i + 1; j < n; j += 1) {
        if (sorted[i][0] > sorted[j][0] && sorted[i][1] > sorted[j][1]) {
          dp[j] = Math.max(dp[i] + 1, dp[j]);
          answer = Math.max(answer, dp[j]);
        }
      }
    }
    return answer;
  }

  // ───────────── 公共：开头两步「原始顺序 → 排序后」 ─────────────

  function leadSteps(run, rawItems, order) {
    run.emit({
      kind: 'raw', layout: 'raw', code: 'sort', note: NOTES().greedy.leadRaw(rawItems.length), chain: [], chainNote: '',
    });
    run.emit({
      kind: 'sorted', layout: 'sorted', code: 'cmp', note: NOTES().greedy.leadSorted[order], chain: [], chainNote: '',
    });
  }

  // ───────────── 方法二：贪心 + 二分（最长严格递增子序列） ─────────────

  const entry = (value, chain) => Object.freeze({ value, chain: Object.freeze(chain) });

  function emitGreedy(run, patch) {
    run.steps.push(Object.freeze({
      kind: 'init', code: 'f0', note: '', layout: 'sorted', hold: 1,
      i: null, f: run.f, lo: null, hi: null, mid: null, changed: null, loMoved: null,
      compares: run.compares, done: false, answer: null, chain: [], chainNote: '',
      ...patch,
    }));
  }

  /** 二分找「第一个 ≥ num」：先取 mid 比较（binStep），再移动 lo / hi（binMove）。期间一直展示「num 将接在哪条链后面」。 */
  function binarySteps(run, i, num, expected, chain, chainNote) {
    const text = NOTES().greedy;
    let lo = 0;
    let hi = run.f.length - 1;
    const state = (patch) => ({ i, lo, hi, mid: null, loMoved: null, chain, chainNote, ...patch });
    run.emit(state({ kind: 'binInit', code: 'binInit', note: text.binInit(hi) }));
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      const value = run.f[mid].value;
      run.compares += 1;
      run.emit(state({ kind: 'binStep', mid, code: 'binMid', note: text.binMid(mid, value, num) }));
      const goRight = value < num;
      if (goRight) lo = mid + 1;
      else hi = mid;
      const note = goRight ? text.binLo(value, num, lo) : text.binHi(value, num, hi);
      run.emit(state({ kind: 'binMove', mid, loMoved: goRight, code: goRight ? 'binLo' : 'binHi', note }));
    }
    if (lo !== expected) throw new Error('内部错误：二分结果与 lower_bound 不一致。');
    const prev = lo > 0 ? run.f[lo - 1].value : null;
    run.emit(state({ kind: 'binFound', code: 'lowerBound', note: text.binFound(lo, run.f[lo].value, prev, num) }));
  }

  function pushStep(run, i, num, tail) {
    const text = NOTES().greedy;
    run.f = Object.freeze([...run.f, entry(num, [...tail.chain, i])]);
    const last = run.f[run.f.length - 1];
    run.emit({
      kind: 'push', i, changed: run.f.length - 1, code: 'push', note: text.push(num, tail.value, run.f.length),
      chain: last.chain, chainNote: text.chain.fresh(run.f.length),
    });
  }

  function replaceStep(run, i, num, tail, binary) {
    const text = NOTES().greedy;
    const pos = lowerBound(run.f, num);
    const base = pos > 0 ? run.f[pos - 1].chain : [];
    const baseNote = pos > 0 ? text.chain.extend(pos) : text.chain.alone;
    run.emit({
      kind: 'needReplace', i, lo: pos, hi: pos, code: 'lowerBound', note: text.needReplace(num, tail.value),
      chain: base, chainNote: baseNote,
    });
    if (binary) binarySteps(run, i, num, pos, base, baseNote);
    const oldValue = run.f[pos].value;
    run.f = withAt(run.f, pos, entry(num, [...base, i]));
    run.emit({
      kind: 'replace', i, changed: pos, lo: pos, hi: pos, code: 'replace',
      note: text.replace(pos, oldValue, num, run.f.length), chain: run.f[pos].chain, chainNote: text.chain.fresh(pos + 1),
    });
  }

  function scanGreedy(run, items, binary) {
    const text = NOTES().greedy;
    for (let i = 1; i < items.length; i += 1) {
      const num = items[i].h;
      const tail = run.f[run.f.length - 1];
      run.emit({
        kind: 'pick', i, code: 'ifTail', note: text.pick(i, num, tail.value),
        chain: tail.chain, chainNote: text.chain.longest(run.f.length),
      });
      run.compares += 1;
      if (num > tail.value) pushStep(run, i, num, tail);
      else replaceStep(run, i, num, tail, binary);
    }
    const last = run.f[run.f.length - 1];
    run.emit({
      kind: 'done', code: 'return', note: text.done(run.f.length), done: true, answer: run.f.length,
      chain: last.chain, chainNote: text.chain.longest(run.f.length), hold: 2.5,
    });
  }

  /** 和 C++ std::lower_bound 同义：第一个 >= num 的下标（f 非空时必然存在）。 */
  function lowerBound(entries, num) {
    let lo = 0;
    let hi = entries.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (entries[mid].value < num) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }

  function buildGreedySteps(input, options) {
    const { binary = true, lead = false, order = 'desc' } = options || {};
    const { items, rawItems = items } = input;
    assertNonEmpty(items, 'buildGreedySteps');
    const run = { steps: [], f: Object.freeze([]), compares: 0, emit: (patch) => emitGreedy(run, patch) };
    const text = NOTES().greedy;
    if (lead) leadSteps(run, rawItems, order);
    run.emit({
      kind: 'init', code: 'f0', note: text.init(items.map((item) => item.h)), chain: [], chainNote: '',
    });
    run.f = Object.freeze([entry(items[0].h, [0])]);
    run.emit({
      kind: 'push', i: 0, changed: 0, code: 'f0', note: text.first(items[0].h),
      chain: run.f[0].chain, chainNote: text.chain.fresh(1),
    });
    scanGreedy(run, items, binary);
    return run.steps;
  }

  // ───────────── 方法一：O(n²) 动态规划 ─────────────

  function emitDp(run, patch) {
    run.steps.push(Object.freeze({
      kind: 'init', code: 'f', note: '', layout: 'sorted', hold: 1,
      i: null, j: null, f: run.f, from: run.from, compares: run.compares, less: null, updated: false,
      best: run.best, bestIndex: run.bestIndex, chain: [], chainNote: '', done: false, answer: null,
      ...patch,
    }));
  }

  /** 从 end 沿 from 往回走到链头，返回从内到外的下标。 */
  function buildChain(from, end) {
    const chain = [];
    for (let cur = end; cur != null; cur = from[cur]) {
      if (chain.length > from.length) throw new Error('内部错误：前驱关系成环。');
      chain.push(cur);
    }
    return chain.reverse();
  }

  function compareStep(run, items, i, j) {
    const text = NOTES().dp;
    const a = items[j].h;
    const b = items[i].h;
    const oldValue = run.f[i];
    const candidate = run.f[j] + 1;
    const less = a < b;
    const updated = less && candidate > oldValue;
    run.compares += 1;
    if (updated) {
      run.f = withAt(run.f, i, candidate);
      run.from = withAt(run.from, i, j);
      if (candidate > run.best) {
        run.best = candidate;
        run.bestIndex = i;
      }
    }
    const note = !less ? text.skipped(j, a, i, b)
      : updated ? text.updated(j, a, i, b, oldValue, candidate)
        : text.kept(j, a, i, b, candidate, run.f[i]);
    run.emit({
      kind: 'compare', i, j, code: updated ? 'update' : 'if', note, less, updated,
      chain: buildChain(run.from, i), chainNote: text.chain(i, b, run.f[i]),
    });
  }

  function scanDp(run, items) {
    const text = NOTES().dp;
    for (let i = 1; i < items.length; i += 1) {
      run.emit({
        kind: 'outer', i, code: 'loopI', note: text.outer(i, items[i].h),
        chain: buildChain(run.from, i), chainNote: text.chain(i, items[i].h, run.f[i]),
      });
      for (let j = 0; j < i; j += 1) compareStep(run, items, i, j);
    }
    run.emit({
      kind: 'done', code: 'return', note: text.done(run.best), done: true, answer: run.best,
      chain: buildChain(run.from, run.bestIndex), chainNote: text.best(run.best), hold: 2.5,
    });
  }

  function buildDpSteps(input, options) {
    const { lead = false } = options || {};
    const { items, rawItems = items } = input;
    assertNonEmpty(items, 'buildDpSteps');
    const run = {
      steps: [], f: Object.freeze(items.map(() => 1)), from: Object.freeze(items.map(() => null)), compares: 0, best: 1,
      bestIndex: 0,
      emit: (patch) => emitDp(run, patch),
    };
    if (lead) leadSteps(run, rawItems, 'desc');
    run.emit({ kind: 'init', code: 'f', note: NOTES().dp.init, chain: [], chainNote: '' });
    scanDp(run, items);
    return run.steps;
  }

  ns.algo = {
    buildGreedySteps,
    buildDpSteps,
    solveBruteForce,
    solveDescending,
    isChainValid,
  };
})(globalThis.X354 = globalThis.X354 || {});
