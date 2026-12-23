// DOM 小工具：建元素、按 key 复用节点（mount）、舞台里的常驻区域（region）、内联 SVG 图标。
(function (ns) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const ICONS = {
    restart: '<path d="M5 5h2v14H5z"/><path d="M20 5l-10 7 10 7z"/>',
    prev: '<path d="M7 5h2v14H7z"/><path d="M18 5l-9 7 9 7z"/>',
    play: '<path d="M7 4.5l13 7.5-13 7.5z"/>',
    pause: '<path d="M6.5 5h3.5v14H6.5z"/><path d="M14 5h3.5v14H14z"/>',
    next: '<path d="M15 5h2v14h-2z"/><path d="M6 5l9 7-9 7z"/>',
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = String(text);
    return node;
  }

  /** 按 key 对齐 children：已有的复用并更新，多余的移除，最终顺序与 items 一致。
   *  parent 里只能放被 mount 管理的节点（每个都有 data-key），且 key 不能重复，否则直接报错。 */
  function mount(parent, items, handlers) {
    if (typeof handlers.key !== 'function' || typeof handlers.create !== 'function') {
      throw new Error('mount：需要提供 key 与 create 函数。');
    }
    const ids = items.map((item, index) => String(handlers.key(item, index)));
    const seen = new Set();
    const duplicate = ids.find((id) => seen.has(id) || !seen.add(id));
    if (duplicate != null) throw new Error(`mount：key「${duplicate}」重复。`);
    const unmanaged = Array.from(parent.children).find((node) => node.dataset.key == null);
    if (unmanaged) throw new Error('mount：parent 里有不带 data-key 的子节点，它会被误删。');
    const existing = new Map(Array.from(parent.children, (node) => [node.dataset.key, node]));
    const kept = new Set();
    items.forEach((item, index) => {
      let node = existing.get(ids[index]);
      if (!node) {
        node = handlers.create(item);
        node.dataset.key = ids[index];
      }
      handlers.update(node, item, index);
      kept.add(ids[index]);
      if (parent.children[index] !== node) parent.insertBefore(node, parent.children[index] ?? null);
    });
    existing.forEach((node, id) => {
      if (!kept.has(id)) node.remove();
    });
  }

  /** 取回（或新建）舞台里一块常驻区域。节点跨步骤复用，CSS 过渡才有「移动」的效果。 */
  function region(parent, name, className) {
    let node = Array.from(parent.children).find((child) => child.dataset.region === name);
    if (!node) {
      node = el('div', className);
      node.dataset.region = name;
      parent.appendChild(node);
    }
    return node;
  }

  function icon(name) {
    const shape = ICONS[name];
    if (!shape) throw new Error(`icon：没有名为「${name}」的图标。`);
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('icon');
    svg.innerHTML = shape;
    return svg;
  }

  ns.util = { el, mount, region, icon };
})(globalThis.X354 = globalThis.X354 || {});
