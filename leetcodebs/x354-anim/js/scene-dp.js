// 场景②：方法一，O(n²) 动态规划。f[i] = 以 h[i] 结尾的最长严格递增子序列长度。
(function (ns) {
  'use strict';

  const SCENE = {
    id: 'dp',
    tab: '方法一：动态规划',
    tabNote: 'O(n²)',
    title: '② 方法一：O(n²) 动态规划',
    intro: [
      '状态：`f[i]` = 以 `h[i]` 结尾的最长严格递增子序列的长度（也就是「最外面是第 i 个信封」时最多能套几个）。',
      '转移：`f[i] = max{ f[j] | j < i 且 h[j] < h[i] } + 1`。枚举前面每一个比它矮的 `h[j]`，接到后面；一个都没有时 `f[i] = 1`。',
      '答案 = `max(f)`。排序 O(n log n)，DP O(n²)，空间 O(n)。',
      '右下角会实时累计比较次数：它是 `n(n-1)/2`。n = 10⁵ 时约 5×10⁹ 次，所以官方题解也提示这个方法可能超时。',
      '你的 `x354.cpp` 就是这个思路的「反向」版本：按高从大到小排序，从最外层往里递推 `dp[j] = max(dp[j], dp[i] + 1)`，转移条件是宽高都严格更大。两者等价，复杂度同样是 O(n²)。',
    ],
    code: () => ns.snippets.dp(),
    build: (ctx) => ns.algo.buildDpSteps(ctx, { lead: true }),
    render,
  };

  function cellViews(step) {
    return step.f.map((value, k) => ({
      key: k,
      value,
      label: `f[${k}]`,
      cls: [
        k === step.j ? 'is-scan' : '',
        step.updated && k === step.i ? 'is-changed' : '',
        !step.updated && k === step.i ? 'is-current' : '',
      ].filter(Boolean).join(' '),
      tags: [...(step.i === k ? [{ text: 'i', cls: 'i' }] : []), ...(step.j === k ? [{ text: 'j', cls: 'j' }] : [])],
    }));
  }

  function statRows(step, ctx) {
    const total = (ctx.items.length * (ctx.items.length - 1)) / 2;
    return [
      { label: '比较次数（j 循环）', value: `${step.compares} / ${total}` },
      { label: '目前最长 max(f)', value: step.best, cls: 'is-accent' },
      ...(step.done ? [{ label: '答案 = max(f)', value: step.answer, cls: 'is-accent' }] : []),
    ];
  }

  function banner(step) {
    if (!step.done) return null;
    return { cls: 'is-ok', text: `答案 = max(f) = ${step.answer}，一共比较了 ${step.compares} 次。` };
  }

  function render(stage, step, ctx) {
    const { views } = ns;
    stage.tools.replaceChildren();
    const marks = views.chainMarks(step, step.i, step.j);
    const tags = views.tagColumn(ctx.items.length, step.i, 'i').map((list, k) => (k === step.j ? [...list, { text: 'j', cls: 'j' }] : list));
    views.envelopes(stage.root, ctx, step, marks, tags);
    views.cells(stage.root, 'f[i] = 以 h[i] 结尾的最长严格递增子序列长度（初始都是 1）：', cellViews(step));
    views.bottom(stage.root, {
      chain: step.chain, valid: true, note: step.chainNote, ctx, emptyText: step.chain.length === 0 ? step.chainNote : '',
    }, statRows(step, ctx), banner(step));
  }

  ns.scenes = ns.scenes || {};
  ns.scenes[SCENE.id] = SCENE;
})(globalThis.X354 = globalThis.X354 || {});
