// 通用视图组件：信封卡片行、f 数组格子、嵌套示意图、统计块、代码面板。
// 全部是「给一个视图模型 → 更新常驻区域的 DOM」，不保存状态；节点复用靠 util.mount / util.region。
(function (ns) {
  'use strict';

  const TAG_CLASS = { i: 'tag-i', j: 'tag-j', lo: 'tag-lo', hi: 'tag-hi', mid: 'tag-mid' };
  const DEPTH_COLORS = ['#4ade80', '#38bdf8', '#c084fc', '#f472b6', '#fb923c', '#facc15', '#a3e635', '#22d3ee'];
  const COMPACT_ABOVE = 14; // 超过这个数量，卡片里就放不下「宽×高」了，只在悬停提示里显示

  const util = () => ns.util;
  const el = (tag, cls, text) => util().el(tag, cls, text);
  const pill = (t) => el('span', `tag ${TAG_CLASS[t.cls] || ''}`, t.text);
  const withTags = (node, list) => node.replaceChildren(...(list || []).map(pill));

  // ───────────── 小工具 ─────────────

  /** 长度为 n 的空标签列，只在 index 处放一个标签。 */
  function tagColumn(n, index, cls) {
    return Array.from({ length: n }, (_, k) => (k === index ? [{ text: cls, cls }] : []));
  }

  /** 链上的成员标绿，当前位置标琥珀，扫描位置标蓝（优先级：当前 > 扫描 > 链）。 */
  function chainMarks(step, current, scan) {
    const marks = [];
    step.chain.forEach((index) => {
      marks[index] = 'is-chain';
    });
    if (scan != null) marks[scan] = 'is-scan';
    if (current != null) marks[current] = 'is-current';
    return marks;
  }

  function caption(root, name, text) {
    util().region(root, name, 'region-caption').textContent = text;
  }

  // ───────────── 信封卡片行 ─────────────

  function envelopeViews(ctx, step, marks, tagsByIndex) {
    const { items, rawIndex } = ctx;
    const n = items.length;
    const maxW = Math.max(...items.map((it) => it.w));
    const maxH = Math.max(...items.map((it) => it.h));
    const raw = step.layout === 'raw';
    return items.map((item, index) => ({
      id: item.id,
      x: ((raw ? rawIndex.get(item.id) : index) + 0.5) / n,
      rectW: 78 * item.w / maxW,
      rectH: 14 + 40 * item.h / maxH,
      cls: raw ? '' : marks[index] || '',
      tags: raw ? [] : tagsByIndex[index] || [],
      compact: n > COMPACT_ABOVE,
      slot: 100 / n,
      item,
    }));
  }

  function createCard() {
    const card = el('div', 'env-card');
    const box = el('div', 'env-box');
    box.append(el('div', 'env-rect')); // 矩形只建一次：节点保留，高亮的颜色过渡才会生效
    card.append(el('div', 'tags'), box, el('div', 'env-dim'), el('div', 'env-h'));
    return card;
  }

  function updateCard(card, v) {
    const [tagBox, box, dim, height] = card.children;
    const rect = box.firstChild;
    card.className = `env-card ${v.cls}${v.compact ? ' is-compact' : ''}`;
    card.style.left = `${v.x * 100}%`;
    card.style.width = `${v.slot}%`;
    card.title = `输入里的第 ${v.item.id + 1} 个信封：宽 ${v.item.w}，高 ${v.item.h}`;
    withTags(tagBox, v.tags);
    rect.style.width = `${v.rectW}%`;
    rect.style.height = `${v.rectH}px`;
    dim.textContent = v.compact ? '\u00a0' : `${v.item.w}×${v.item.h}`;
    height.textContent = v.item.h;
  }

  function envelopes(root, ctx, step, marks, tagsByIndex) {
    const u = util();
    const raw = step.layout === 'raw';
    const orderText = ctx.order === 'asc' ? '升序（错误示范）' : '降序';
    caption(root, 'env-caption', raw ? '原始输入顺序' : `排序后：w 升序，w 相同时 h ${orderText}`);
    u.mount(u.region(root, 'env', 'region region-env'), envelopeViews(ctx, step, marks, tagsByIndex), {
      key: (v) => v.id,
      create: createCard,
      update: updateCard,
    });
  }

  // ───────────── f 数组格子 ─────────────

  function cells(root, captionText, cellViews) {
    const u = util();
    caption(root, 'cells-caption', captionText);
    u.mount(u.region(root, 'cells', 'region region-cells'), cellViews, {
      key: (c) => c.key,
      create: () => {
        const cell = el('div', 'cell');
        cell.append(el('div', 'tags'), el('div', 'cell-value'), el('div', 'cell-index'));
        return cell;
      },
      update: (node, c) => {
        const [tagBox, value, label] = node.children;
        node.className = `cell ${c.cls || ''}`;
        node.title = c.title || '';
        withTags(tagBox, c.tags);
        value.textContent = c.value;
        label.textContent = c.label;
      },
    });
  }

  // ───────────── 嵌套示意图 + 统计 ─────────────

  /** 计算每层信封画在哪里。合法链会放大层与层的间距（否则 5 和 6 看起来几乎一样大）。 */
  function nestLayout(items, boxW, boxH, valid) {
    const count = items.length;
    const maxW = Math.max(...items.map((it) => it.w));
    const maxH = Math.max(...items.map((it) => it.h));
    const scale = Math.min((boxW - 16) / maxW, (boxH - 16) / maxH);
    const stepW = valid ? (maxW * 0.8) / count : 0;
    const stepH = valid ? (maxH * 0.8) / count : 0;
    const sizes = new Array(count);
    for (let k = count - 1; k >= 0; k -= 1) {
      const outer = sizes[k + 1];
      const w = outer ? Math.min(items[k].w, outer.w - stepW) : items[k].w;
      const h = outer ? Math.min(items[k].h, outer.h - stepH) : items[k].h;
      sizes[k] = { w: Math.max(w, maxW * 0.1), h: Math.max(h, maxH * 0.1) };
    }
    return sizes.map((s, k) => ({
      width: s.w * scale,
      height: s.h * scale,
      left: (boxW - s.w * scale) / 2,
      top: (boxH - s.h * scale) / 2,
      color: DEPTH_COLORS[k % DEPTH_COLORS.length],
    }));
  }

  /** 标签写在矩形上边线：最里层放左上角内部；外层骑在自己的上边线上，左右交替，避免相邻两层重叠。 */
  function labelFits(rect, inner) {
    return inner ? rect.height - inner.height >= 14 : rect.width >= 46 && rect.height >= 18;
  }

  function nestView(region, chain, options) {
    let box = region.querySelector('.nest-box');
    if (!box) {
      box = el('div', 'nest-box');
      region.append(box, el('div', 'nest-empty', '播放后，这里会画出当前选中的信封链'), el('div', 'chain-list'), el('div', 'chain-note'));
    }
    const items = chain.map((index) => options.ctx.items[index]);
    const empty = region.querySelector('.nest-empty');
    empty.hidden = items.length > 0;
    empty.textContent = options.emptyText || '播放后，这里会画出当前选中的信封链';
    const rects = nestLayout(items, box.clientWidth || 240, box.clientHeight || 150, options.valid);
    util().mount(box, rects, {
      key: (_, k) => k,
      create: () => {
        const rect = el('div', 'nest-rect');
        rect.append(el('span', 'nest-label'));
        return rect;
      },
      update: (node, r, k) => {
        const label = node.firstChild;
        const innermost = k === 0 || options.valid === false; // 不合法的链按真实比例画，标签放进框内
        node.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;`
          + `border-color:${r.color};background:${r.color}2e;z-index:${rects.length - k}`;
        label.textContent = labelFits(r, rects[k - 1]) ? `${items[k].w}×${items[k].h}` : '';
        label.className = `nest-label${innermost ? ' is-inner' : ''}${k % 2 ? ' is-right' : ''}`;
      },
    });
    util().mount(region.querySelector('.chain-list'), items, {
      key: (_, k) => k,
      create: () => el('span', 'chain-chip'),
      update: (node, item, k) => {
        node.textContent = k === 0 ? `[${item.w},${item.h}]` : `→ [${item.w},${item.h}]`;
        node.style.color = rects[k].color;
      },
    });
    region.querySelector('.chain-note').textContent = items.length ? options.note || '' : '';
    region.classList.toggle('is-invalid', options.valid === false);
  }

  function stats(region, rows) {
    util().mount(region, rows, {
      key: (r) => r.label,
      create: () => {
        const tile = el('div', 'stat');
        tile.append(el('div', 'stat-label'), el('div', 'stat-value'));
        return tile;
      },
      update: (tile, r) => {
        tile.className = `stat ${r.cls || ''}`;
        tile.children[0].textContent = r.label;
        tile.children[1].textContent = r.value;
      },
    });
  }

  function bottom(root, nest, statRows, banner) {
    const u = util();
    const wrap = u.region(root, 'bottom', 'region region-bottom');
    nestView(u.region(wrap, 'nest', 'nest'), nest.chain, nest);
    const side = u.region(wrap, 'side', 'bottom-side');
    stats(u.region(side, 'stats', 'stats'), statRows);
    const node = u.region(side, 'banner', 'banner');
    node.className = `banner ${banner ? banner.cls : ''}`;
    node.textContent = banner ? banner.text : '';
    node.hidden = !banner;
  }

  // ───────────── 分段开关 / 代码面板 ─────────────

  function segmented(region, options, currentId, onPick) {
    if (!region.children.length) {
      options.forEach((option) => {
        const button = el('button', 'seg-btn', option.label);
        button.type = 'button';
        button.dataset.value = option.id;
        button.addEventListener('click', () => onPick(option.id));
        region.appendChild(button);
      });
    }
    Array.from(region.children).forEach((button, k) => {
      const on = options[k].id === currentId;
      button.classList.toggle('is-on', on);
      button.setAttribute('aria-pressed', String(on));
    });
  }

  function codeSpans(text) {
    const cut = text.indexOf('//');
    if (cut === -1) return [document.createTextNode(text)];
    return [document.createTextNode(text.slice(0, cut)), el('span', 'tx-comment', text.slice(cut))];
  }

  function codePanel(container, lines, activeId) {
    util().mount(container, lines, {
      key: (l) => l.id,
      create: () => {
        const row = el('div', 'code-line');
        row.append(el('span', 'ln'), el('span', 'tx'));
        return row;
      },
      update: (row, l, index) => {
        row.className = `code-line ${l.cls} ${l.id === activeId ? 'is-active' : ''}`;
        row.children[0].textContent = l.cls === 'expand' ? '' : index + 1;
        row.children[1].replaceChildren(...codeSpans(l.text));
      },
    });
    if (container.dataset.active === activeId) return;
    container.dataset.active = activeId;
    const active = container.querySelector('.code-line.is-active');
    if (active) container.scrollTop = Math.max(0, active.offsetTop - container.clientHeight / 2);
  }

  ns.views = { tagColumn, chainMarks, envelopes, cells, bottom, segmented, codePanel };
})(globalThis.X354 = globalThis.X354 || {});
