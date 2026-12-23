// 场景①：排序降维。用错误/正确两种排序各跑一遍 LIS，直观看到「同宽必须按高降序」的原因。
(function (ns) {
  'use strict';

  const ORDER_OPTIONS = [
    { id: 'desc', label: '同宽时 h 降序（正确）' },
    { id: 'asc', label: '同宽时 h 升序（错误示范）' },
  ];

  const SCENE = {
    id: 'reduce',
    tab: '排序降维',
    tabNote: '为什么要「同宽高降序」',
    title: '① 先排序，把二维问题降成一维',
    intro: [
      '能依次套起来的一组信封，宽 `w` 和高 `h` 都必须严格递增。同时盯着两个维度很难受，所以先固定一个：按 `w` 升序排序，之后只要按数组顺序选，`w` 就自动「不递减」。',
      '如果所有 `w` 互不相同，「不递减」就等于「严格递增」，`w` 维度可以彻底忽略，只剩一件事：求 `h` 的最长严格递增子序列（LIS，第 300 题）。',
      '但 `w` 可能相同。同宽的信封互相套不进去，每种宽度最多选 1 个。完全不管它的话，`[(1,1),(1,2),(1,3),(1,4)]` 的 `h` 是 `[1,2,3,4]`，会算出错误的 4（正确答案是 1）。',
      '解决办法：`w` 相同时按 `h` 降序。这样同宽信封在序列里的高度是从高到矮排的，任何严格递增子序列最多只能带上其中一个——从根上杜绝了错误。',
      '结论：按「`w` 升序、同宽 `h` 降序」排序，答案 = `h` 序列的最长严格递增子序列长度。点右上角的开关，切换错误/正确两种排序对比。',
    ],
    code: (ctx) => ns.snippets.greedy({ order: ctx.order, binary: false }),
    build: (ctx) => ns.algo.buildGreedySteps(ctx, { binary: false, lead: true, order: ctx.order }),
    render,
  };

  function statRows(step, ctx) {
    const done = step.kind === 'done';
    return [
      { label: 'f 的长度（= h 的 LIS 长度）', value: step.f.length, cls: done ? 'is-accent' : '' },
      { label: '正确答案（二维暴力核对）', value: ctx.expected, cls: done ? 'is-accent' : '' },
      { label: '信封个数 n', value: ctx.items.length },
    ];
  }

  function verdict(step, ctx) {
    if (step.kind !== 'done') return null;
    if (ns.algo.isChainValid(ctx.items, step.chain) && step.answer === ctx.expected) {
      return { cls: 'is-ok', text: `选出 ${step.answer} 个信封，宽和高都严格递增，可以依次套起来。` };
    }
    return {
      cls: 'is-bad',
      text: `算出 ${step.answer}，但正确答案是 ${ctx.expected}：选出来的链里有宽度相同的信封，它们互相套不进去。`,
    };
  }

  function render(stage, step, ctx) {
    const { views } = ns;
    views.segmented(stage.tools, ORDER_OPTIONS, ctx.order, ns.app.setOrder);
    const marks = views.chainMarks(step, step.i);
    views.envelopes(stage.root, ctx, step, marks, views.tagColumn(ctx.items.length, step.i, 'i'));
    const raw = step.layout === 'raw';
    const heights = (raw ? ctx.rawItems : ctx.items).map((item) => item.h).join(', ');
    const cellViews = step.f.map((entry, k) => ({
      key: k, value: entry.value, label: `f[${k}]`, cls: k === step.changed ? 'is-changed' : '',
    }));
    views.cells(stage.root, `${raw ? '原始顺序下' : '排序后'}只看 h → [${heights}]。f[j] = 长度为 j+1 的递增子序列的最小结尾：`, cellViews);
    views.bottom(stage.root, {
      chain: step.chain, valid: ns.algo.isChainValid(ctx.items, step.chain), note: step.chainNote, ctx,
      emptyText: step.chain.length === 0 ? step.chainNote : '',
    }, statRows(step, ctx), verdict(step, ctx));
  }

  ns.scenes = ns.scenes || {};
  ns.scenes[SCENE.id] = SCENE;
})(globalThis.X354 = globalThis.X354 || {});
