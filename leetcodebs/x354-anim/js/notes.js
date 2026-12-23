// 动画每一步的讲解文案。只负责把数字填进中文句子，不含任何算法逻辑。
(function (ns) {
  'use strict';

  const seq = (values) => `[${values.join(', ')}]`;

  ns.notes = {
    greedy: {
      leadRaw: (n) => `原始输入，共 ${n} 个信封。每个信封标着「宽 w × 高 h」，下面的粗体数字是它的高 h。`,
      leadSorted: {
        desc: '按 w 升序排序；w 相同时按 h 降序。注意宽度相同的信封现在是「高的在前、矮的在后」——这一步是本题的关键。',
        asc: '（错误示范）按 w 升序排序；w 相同时按 h 升序。宽度相同的信封现在是「矮的在前、高的在后」。',
      },
      init: (heights) => `排序后只要按数组顺序选，w 就自动「不递减」。现在忽略 w，只看 h 序列 ${seq(heights)}。约定 f[j] = 长度为 j+1 的递增子序列中「结尾的最小值」，一开始 f 为空。`,
      first: (h) => `第 0 个高度 ${h}：直接作为长度为 1 的链，f = [${h}]。`,
      pick: (i, num, tail) => `看第 ${i} 个：num = h[${i}] = ${num}。先和 f 的末尾 ${tail} 比较。`,
      push: (num, tail, len) => `${num} > ${tail}：比所有链的结尾都大，接在最长的链后面 → 追加到 f 末尾，最长链长度变为 ${len}。`,
      needReplace: (num, tail) => `${num} ≤ ${tail}：接不到最长链后面。改为找出 f 中「第一个 ≥ ${num}」的位置，把那个结尾换成 ${num}。`,
      binInit: (hi) => `lower_bound 的本质是二分查找：在 f[0..${hi}] 里找第一个 ≥ num 的位置，初始 lo = 0，hi = ${hi}。`,
      binMid: (mid, value, num) => `取中点 mid = ${mid}，f[mid] = ${value}。${value} < ${num} 成立吗？`,
      binLo: (value, num, lo) => `${value} < ${num} 成立：目标只可能在右半边，lo = mid + 1 = ${lo}。`,
      binHi: (value, num, hi) => `${value} ≥ ${num}：f[mid] 已经「够大」，答案在左半边（可能就是 mid），hi = mid = ${hi}。`,
      binFound: (pos, value, prev, num) => {
        const before = prev == null ? '，且它左边没有别的结尾' : `，且 f[${pos - 1}] = ${prev} < ${num}`;
        return `lo 与 hi 相遇于 ${pos}：f[${pos}] = ${value} ≥ ${num}${before}。这就是要替换的位置。`;
      },
      replace: (pos, oldValue, num, len) => `f[${pos}]：${oldValue} → ${num}。f 依旧严格递增、长度不变（仍是 ${len}），但长度为 ${pos + 1} 的链结尾变得更小，后面更容易接上。`,
      done: (len) => `遍历结束。f.size() = ${len}，这就是最多能套的信封个数。`,
      chain: {
        longest: (len) => `当前最长的链（长度 ${len}）`,
        extend: (len) => `num 可以接在这条链后面，形成长度 ${len + 1} 的新链`,
        alone: 'num 不超过最小的结尾 f[0]，接不到任何一条链后面，只能自成一条长度为 1 的链',
        fresh: (len) => `一条长度为 ${len} 的链，结尾是刚放进去的 num`,
      },
    },
    dp: {
      init: 'f[i] = 以 h[i] 结尾的最长严格递增子序列的长度。每个元素自己就是长度为 1 的子序列，所以全部初始化为 1。',
      outer: (i, h) => `i = ${i}（h = ${h}）。扫描前面的 j = 0 … ${i - 1}，看谁比它矮、能套在它里面。`,
      updated: (j, a, i, b, oldValue, candidate) => `h[${j}] = ${a} < h[${i}] = ${b}，能套进去：f[i] = max(f[i] = ${oldValue}, f[j] + 1 = ${candidate}) → f[i] = ${candidate}。`,
      kept: (j, a, i, b, candidate, current) => `h[${j}] = ${a} < h[${i}] = ${b}，能套进去，但 f[j] + 1 = ${candidate} ≤ f[i] = ${current}，不更新。`,
      skipped: (j, a, i, b) => `h[${j}] = ${a} ≥ h[${i}] = ${b}：必须严格更矮才能套进去，跳过。`,
      done: (answer) => `所有 f 算完，取最大值 max(f) = ${answer}，就是答案。`,
      chain: (i, h, len) => `以 h[${i}] = ${h} 结尾的最长链（长度 ${len}）`,
      best: (answer) => `最长的一条链（长度 ${answer}）`,
    },
  };
})(globalThis.X354 = globalThis.X354 || {});
