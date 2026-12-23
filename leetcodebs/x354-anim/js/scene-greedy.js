// 场景③：方法二，O(n log n) 贪心 + 二分。f[j] = 长度为 j+1 的递增子序列的最小结尾。
(function (ns) {
  'use strict';

  const SEARCHING = ['binInit', 'binStep', 'binMove', 'binFound'];

  const SCENE = {
    id: 'greedy',
    tab: '方法二：贪心 + 二分',
    tabNote: 'O(n log n)',
    title: '③ 方法二：O(n log n) 贪心 + 二分',
    intro: [
      '换一种状态：`f[j]` = 长度为 `j+1` 的递增子序列中，结尾元素的「最小值」。f 一定严格递增——子序列越长，结尾不可能更小。',
      '每来一个新高度 `num`：若 `num > f.back()`，它能接在最长的链后面，直接追加；否则二分找到「第一个 ≥ num」的位置 `k`，把 `f[k]` 换成 `num`。',
      '替换不会让 f 变长，但让「长度为 k+1 的链」的结尾更小，后面的数更容易接上。f 的长度只增不减，最后 `f.size()` 就是答案。',
      '二分必须找「第一个 ≥」（`lower_bound`），因为要严格递增；如果是非严格递增才用 `upper_bound`。二分使每次操作从 O(n) 降到 O(log n)。',
      '右下角实时统计比较次数，和左下角嵌套图对照：每替换/追加一次，对应长度的链都会更新成「结尾最小」的那条。',
    ],
    code: () => ns.snippets.greedy({ order: 'desc', binary: true }),
    build: (ctx) => ns.algo.buildGreedySteps(ctx, { binary: true, lead: true }),
    render,
  };

  /** 当前被二分「盯住」的格子：比较时是 mid，定位完成后是 lo。 */
  function focusIndex(step) {
    if (!SEARCHING.includes(step.kind)) return null;
    return step.mid != null ? step.mid : step.lo;
  }

  function cellViews(step) {
    const searching = SEARCHING.includes(step.kind);
    const focus = focusIndex(step);
    const markers = [['lo', step.lo], ['hi', step.hi], ['mid', step.mid]];
    return step.f.map((entry, k) => ({
      key: k,
      value: entry.value,
      label: `f[${k}]`,
      cls: [
        searching && !(k >= step.lo && k <= step.hi) ? 'is-out' : '',
        k === focus ? 'is-mid' : '',
        !searching && k === step.changed ? 'is-changed' : '',
        step.kind === 'pick' && k === step.f.length - 1 ? 'is-tail' : '',
      ].filter(Boolean).join(' '),
      tags: markers.filter(([name, at]) => searching && at === k).map(([name]) => ({ text: name, cls: name })),
    }));
  }

  function statRows(step, ctx) {
    const n = ctx.items.length;
    return [
      { label: '比较次数（与末尾比 + 二分）', value: step.compares, cls: 'is-accent' },
      { label: 'f.size()', value: step.f.length, cls: step.done ? 'is-accent' : '' },
      { label: '方法一要比较 n(n-1)/2', value: (n * (n - 1)) / 2 },
    ];
  }

  function banner(step, ctx) {
    if (!step.done) return null;
    const total = (ctx.items.length * (ctx.items.length - 1)) / 2;
    return { cls: 'is-ok', text: `答案 = f.size() = ${step.answer}。本例只比较了 ${step.compares} 次，方法一要比较 ${total} 次。` };
  }

  function render(stage, step, ctx) {
    const { views } = ns;
    stage.tools.replaceChildren();
    const marks = views.chainMarks(step, step.i);
    views.envelopes(stage.root, ctx, step, marks, views.tagColumn(ctx.items.length, step.i, 'i'));
    const heights = ctx.items.map((item) => item.h).join(', ');
    views.cells(stage.root, `排序后只看 h → [${heights}]。f[j] = 长度为 j+1 的递增子序列的最小结尾（f 严格递增）：`, cellViews(step));
    views.bottom(stage.root, {
      chain: step.chain, valid: true, note: step.chainNote, ctx, emptyText: step.chain.length === 0 ? step.chainNote : '',
    }, statRows(step, ctx), banner(step, ctx));
  }

  ns.scenes = ns.scenes || {};
  ns.scenes[SCENE.id] = SCENE;
})(globalThis.X354 = globalThis.X354 || {});
