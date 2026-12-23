// 输入数据：预设、解析校验、随机生成、排序。纯函数，不碰 DOM。
(function (ns) {
  'use strict';

  const MAX_ANIM_N = 24; // 动画最多展示的信封数，再多就挤得看不清了
  const MAX_VALUE = 100000; // 题目约束：1 <= wi, hi <= 10^5
  const RANDOM_COUNT = [6, 12]; // 「随机来一组」的信封个数范围
  const RANDOM_VALUE = 9; // 宽高上限取小一点，才容易撞出「同宽」的情况
  const SEPARATORS = /[\s,;，；[\]()（）]+/;

  const PRESETS = Object.freeze([
    { id: 'ex1', name: '示例 1', envelopes: [[5, 4], [6, 4], [6, 7], [2, 3]] },
    { id: 'ex2', name: '示例 2（全相同）', envelopes: [[1, 1], [1, 1], [1, 1]] },
    { id: 'same', name: '同宽反例', envelopes: [[1, 1], [1, 2], [1, 3], [1, 4]] },
    {
      id: 'rich',
      name: '10 个信封',
      envelopes: [[2, 3], [5, 4], [6, 4], [6, 7], [1, 5], [3, 2], [4, 6], [8, 6], [9, 9], [7, 8]],
    },
  ]);

  function fail(error) {
    return Object.freeze({ ok: false, error });
  }

  function parsePairs(tokens) {
    if (tokens.length % 2 === 1) {
      return fail(`宽和高要成对出现，现在一共读到 ${tokens.length} 个数（奇数个）。`);
    }
    const envelopes = [];
    for (let k = 0; k < tokens.length; k += 2) {
      const w = Number(tokens[k]);
      const h = Number(tokens[k + 1]);
      const inRange = w >= 1 && h >= 1 && w <= MAX_VALUE && h <= MAX_VALUE;
      if (!inRange) {
        return fail(`第 ${k / 2 + 1} 个信封「${tokens[k]},${tokens[k + 1]}」不合法：宽和高都必须是 1 ~ ${MAX_VALUE} 的整数。`);
      }
      envelopes.push([w, h]);
    }
    if (envelopes.length > MAX_ANIM_N) {
      return fail(`动画最多展示 ${MAX_ANIM_N} 个信封，现在有 ${envelopes.length} 个。`);
    }
    return Object.freeze({ ok: true, envelopes });
  }

  /** 解析用户输入：支持「5,4」「5 4」「[5,4]」「5，4」以及换行/空格分隔。 */
  function parseInput(text) {
    const tokens = String(text == null ? '' : text).trim().split(SEPARATORS).filter(Boolean);
    if (tokens.length === 0) {
      return fail('请至少输入一个信封，例如「5,4」。');
    }
    const badIndex = tokens.findIndex((token) => !/^\d+$/.test(token));
    if (badIndex !== -1) {
      return fail(`第 ${badIndex + 1} 个值「${tokens[badIndex]}」不是正整数。`);
    }
    return parsePairs(tokens);
  }

  function formatEnvelopes(envelopes) {
    return envelopes.map(([w, h]) => `${w},${h}`).join('\n');
  }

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

  /** 生成随机信封；同一种子结果可复现。 */
  function randomEnvelopes(count, maxValue, seed) {
    if (!Number.isInteger(count) || count < 1 || !Number.isInteger(maxValue) || maxValue < 1) {
      throw new Error(`randomEnvelopes：参数不合法（count=${count}，maxValue=${maxValue}），都需要是正整数。`);
    }
    const rand = createRandom(seed);
    return Array.from({ length: count }, () => {
      const next = () => 1 + Math.floor(rand() * maxValue);
      return [next(), next()];
    });
  }

  /** 「随机来一组」用的数据：6~12 个信封，宽高 1~9。 */
  function randomSet(seed) {
    const rand = createRandom(seed);
    const count = RANDOM_COUNT[0] + Math.floor(rand() * (RANDOM_COUNT[1] - RANDOM_COUNT[0] + 1));
    return randomEnvelopes(count, RANDOM_VALUE, Math.floor(rand() * 2147483647));
  }

  /** 包成带原始下标的对象，排序后还能认出「原来是第几个」。 */
  function toItems(envelopes) {
    return envelopes.map(([w, h], id) => Object.freeze({ w, h, id }));
  }

  const COMPARATORS = {
    // 正确做法：w 升序，同 w 时 h 降序
    desc: (a, b) => a.w - b.w || b.h - a.h,
    // 错误示范：w 升序，同 w 时 h 升序
    asc: (a, b) => a.w - b.w || a.h - b.h,
  };

  function sortItems(items, order) {
    const compare = COMPARATORS[order || 'desc'];
    if (!compare) {
      throw new Error(`sortItems：未知的排序方式「${order}」，只支持 desc / asc。`);
    }
    return [...items].sort(compare);
  }

  /** inner 能放进 outer 里：宽和高都严格更小。 */
  function isStrictlyNested(inner, outer) {
    return inner.w < outer.w && inner.h < outer.h;
  }

  ns.data = {
    MAX_ANIM_N,
    MAX_VALUE,
    PRESETS,
    parseInput,
    formatEnvelopes,
    randomEnvelopes,
    randomSet,
    toItems,
    sortItems,
    isStrictlyNested,
  };
})(globalThis.X354 = globalThis.X354 || {});
