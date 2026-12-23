// 代码面板里展示的 C++ 片段：取自力扣官方题解（sol1 / sol2 的 C++ 版，省略了类骨架和空数组判断）。
// 每一行带一个 id，步骤快照里的 step.code 指向它，用来高亮「现在执行到哪一行」。
(function (ns) {
  'use strict';

  const line = (id, text, cls) => Object.freeze({ id, text, cls: cls || '' });
  const SORT_HEAD = 'sort(envelopes.begin(), envelopes.end(), [](const auto& e1, const auto& e2) {';
  const CMP_DESC = '    return e1[0] < e2[0] || (e1[0] == e2[0] && e1[1] > e2[1]);';
  const CMP_ASC = '    return e1[0] < e2[0] || (e1[0] == e2[0] && e1[1] < e2[1]);';

  // lower_bound 的等价展开，只为了讲清二分过程；标成 expand 以区别于官方原代码
  const BINARY_EXPAND = [
    line('binInit', '        int lo = 0, hi = f.size() - 1;   // ↓ lower_bound 的展开写法', 'expand'),
    line('binCond', '        while (lo < hi) {', 'expand'),
    line('binMid', '            int mid = (lo + hi) / 2;', 'expand'),
    line('binLo', '            if (f[mid] < num) lo = mid + 1;', 'expand'),
    line('binHi', '            else hi = mid;', 'expand'),
    line('binEnd', '        }   // 循环结束时 lo == hi，就是第一个 >= num 的位置', 'expand'),
  ];

  /** 方法二：贪心 + 二分。order 决定比较函数那一行；binary 决定是否插入二分展开。 */
  function greedy(options) {
    const { order = 'desc', binary = false } = options || {};
    const wrong = order === 'asc';
    return Object.freeze([
      line('sort', SORT_HEAD),
      line('cmp', wrong ? CMP_ASC : CMP_DESC, wrong ? 'is-wrong' : 'is-key'),
      line('sortEnd', '});'),
      line('blank', ''),
      line('f0', 'vector<int> f = {envelopes[0][1]};'),
      line('loop', 'for (int i = 1; i < n; ++i) {'),
      line('ifTail', '    if (int num = envelopes[i][1]; num > f.back()) {'),
      line('push', '        f.push_back(num);'),
      line('closeIf', '    }'),
      line('else', '    else {'),
      line('lowerBound', '        auto it = lower_bound(f.begin(), f.end(), num);'),
      ...(binary ? BINARY_EXPAND : []),
      line('replace', '        *it = num;'),
      line('closeElse', '    }'),
      line('closeLoop', '}'),
      line('return', 'return f.size();'),
    ]);
  }

  /** 方法一：O(n²) 动态规划。 */
  function dp() {
    return Object.freeze([
      line('sort', SORT_HEAD),
      line('cmp', CMP_DESC, 'is-key'),
      line('sortEnd', '});'),
      line('blank', ''),
      line('f', 'vector<int> f(n, 1);'),
      line('loopI', 'for (int i = 1; i < n; ++i) {'),
      line('loopJ', '    for (int j = 0; j < i; ++j) {'),
      line('if', '        if (envelopes[j][1] < envelopes[i][1]) {'),
      line('update', '            f[i] = max(f[i], f[j] + 1);'),
      line('closeIf', '        }'),
      line('closeJ', '    }'),
      line('closeI', '}'),
      line('return', 'return *max_element(f.begin(), f.end());'),
    ]);
  }

  ns.snippets = { greedy, dp };
})(globalThis.X354 = globalThis.X354 || {});
