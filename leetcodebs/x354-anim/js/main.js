// 页面入口：把数据栏、场景页签、播放器、代码面板接起来。
(function (ns) {
  'use strict';

  const SCENE_ORDER = ['reduce', 'dp', 'greedy'];
  const HASH_PATTERN = /^#([a-z]+)(?:@(\d+))?$/; // #场景id[@步数]，可直接分享到某一步
  const IDS = {
    presets: 'presets', input: 'input', apply: 'apply', random: 'random', msg: 'data-msg', tabs: 'tabs',
    sceneTitle: 'scene-title', sceneIntro: 'scene-intro', stage: 'stage', tools: 'tools', code: 'code',
    note: 'note', prev: 'prev', play: 'play', next: 'next', restart: 'restart', speed: 'speed',
    speedOut: 'speed-out', progress: 'progress', progressOut: 'progress-out',
  };

  const dom = {};
  const state = {
    envelopes: [], sceneId: 'reduce', order: 'desc', scene: null, ctx: null, codeLines: [],
  };
  let player = null;

  function buildContext() {
    const order = state.sceneId === 'reduce' ? state.order : 'desc';
    const rawItems = ns.data.toItems(state.envelopes);
    return Object.freeze({
      rawItems,
      rawIndex: new Map(rawItems.map((item, index) => [item.id, index])),
      items: ns.data.sortItems(rawItems, order),
      order,
      expected: ns.algo.solveBruteForce(state.envelopes),
    });
  }

  /** 文案里用反引号包住的部分渲染成行内代码。 */
  function richText(text) {
    return text.split('`').map((part, k) => (k % 2 ? ns.util.el('code', '', part) : document.createTextNode(part)));
  }

  function renderMeta(scene) {
    dom.sceneTitle.textContent = scene.title;
    const items = scene.intro.map((text) => {
      const item = ns.util.el('li');
      item.append(...richText(text));
      return item;
    });
    dom.sceneIntro.replaceChildren(...items);
    // 页签是一组「切换按钮」而不是完整的 tabs 模式：方向键留给步进，不让键盘语义打架
    Array.from(dom.tabs.children).forEach((tab) => tab.setAttribute('aria-pressed', String(tab.dataset.scene === scene.id)));
  }

  function renderStep(step, index, total) {
    state.scene.render({ root: dom.stage, tools: dom.tools }, step, state.ctx);
    ns.views.codePanel(dom.code, state.codeLines, step.code);
    dom.note.textContent = step.note;
    dom.progress.max = String(total - 1);
    dom.progress.value = String(index);
    dom.progressOut.textContent = `第 ${index + 1} / ${total} 步`;
    if (!player.isPlaying()) writeHash(index); // 自动播放时每步都写地址栏会被浏览器限流，停下再写
  }

  function setPlayButton(playing) {
    dom.play.replaceChildren(ns.util.icon(playing ? 'pause' : 'play'));
    dom.play.setAttribute('aria-label', playing ? '暂停' : '播放');
    dom.play.title = playing ? '暂停（空格）' : '播放（空格）';
  }

  /** fresh=true 清空舞台（换场景或换数据）；否则保留节点，让信封「滑」到新位置。 */
  function loadScene(changes) {
    const scene = ns.scenes[state.sceneId];
    if (!scene) throw new Error(`没有 id 为「${state.sceneId}」的场景。`);
    if (changes.fresh) {
      dom.stage.replaceChildren();
      dom.tools.replaceChildren();
    }
    state.scene = scene;
    state.ctx = buildContext();
    state.codeLines = scene.code(state.ctx);
    renderMeta(scene);
    player.load(scene.build(state.ctx), changes.step || 0);
  }

  function showMessage(text, isError) {
    dom.msg.textContent = text;
    dom.msg.className = `msg ${isError ? 'is-error' : 'is-ok'}`;
  }

  function describeData() {
    return `${state.envelopes.length} 个信封；正确答案（二维暴力核对）= ${state.ctx.expected}`;
  }

  /** 换一组信封：重建当前场景，并在数据栏显示个数与正确答案。 */
  function useEnvelopes(envelopes) {
    state.envelopes = envelopes;
    loadScene({ fresh: true, step: 0 });
    showMessage(describeData(), false);
  }

  function applyInput() {
    const result = ns.data.parseInput(dom.input.value);
    if (!result.ok) {
      showMessage(result.error, true);
      return;
    }
    useEnvelopes(result.envelopes);
  }

  function applyRandom() {
    const envelopes = ns.data.randomSet(Date.now());
    dom.input.value = ns.data.formatEnvelopes(envelopes);
    useEnvelopes(envelopes);
  }

  function writeHash(index) {
    const hash = `#${state.sceneId}@${index}`;
    if (location.hash === hash) return;
    try {
      history.replaceState(null, '', hash);
    } catch {
      location.hash = hash; // 个别环境对 file:// 限制 replaceState，退回直接改 hash
    }
  }

  function readHash() {
    const match = HASH_PATTERN.exec(location.hash);
    if (!match || !SCENE_ORDER.includes(match[1])) return null;
    return { sceneId: match[1], step: match[2] ? Number(match[2]) : 0 };
  }

  function applyHash() {
    const target = readHash();
    if (!target || `#${state.sceneId}@${player.getIndex()}` === location.hash) return;
    state.sceneId = target.sceneId;
    loadScene({ fresh: true, step: target.step });
  }

  function onKey(event) {
    const tag = event.target.tagName;
    const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag);
    const onButton = tag === 'BUTTON' || tag === 'A'; // 焦点在按钮上时空格/回车等于点它，别抢
    if (typing || event.metaKey || event.ctrlKey || event.altKey) return;
    if (onButton && event.key === ' ') return;
    const actions = {
      ArrowLeft: () => player.prev(),
      ArrowRight: () => player.next(),
      Home: () => player.goTo(0),
      ' ': () => player.toggle(),
    };
    const action = actions[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  }

  function buildPresets() {
    ns.data.PRESETS.forEach((preset) => {
      const button = ns.util.el('button', 'chip', preset.name);
      button.type = 'button';
      button.addEventListener('click', () => {
        dom.input.value = ns.data.formatEnvelopes(preset.envelopes);
        applyInput();
      });
      dom.presets.appendChild(button);
    });
  }

  function buildTabs() {
    SCENE_ORDER.forEach((id) => {
      const scene = ns.scenes[id];
      if (!scene) throw new Error(`缺少场景「${id}」，请检查 script 标签是否都加载了。`);
      const button = ns.util.el('button', 'tab');
      const label = ns.util.el('span', 'tab-label');
      label.append(ns.util.el('span', 'tab-title', scene.tab), ns.util.el('small', '', scene.tabNote));
      button.type = 'button';
      button.dataset.scene = id;
      button.setAttribute('aria-pressed', 'false');
      button.append(ns.util.el('span', 'num', String(SCENE_ORDER.indexOf(id) + 1)), label);
      button.addEventListener('click', () => {
        state.sceneId = id;
        loadScene({ fresh: true, step: 0 });
      });
      dom.tabs.appendChild(button);
    });
  }

  function wireControls() {
    dom.apply.addEventListener('click', applyInput);
    dom.random.addEventListener('click', applyRandom);
    dom.prev.addEventListener('click', () => player.prev());
    dom.next.addEventListener('click', () => player.next());
    dom.play.addEventListener('click', () => player.toggle());
    dom.restart.addEventListener('click', () => player.goTo(0));
    dom.speed.addEventListener('input', () => {
      const value = Number(dom.speed.value);
      player.setSpeed(value);
      dom.speedOut.textContent = `${value}×`;
    });
    dom.progress.addEventListener('input', () => player.goTo(Number(dom.progress.value)));
    document.addEventListener('keydown', onKey);
    window.addEventListener('hashchange', applyHash);
    // 鼠标点完按钮后把焦点还回页面，否则随后的空格/方向键会被这个按钮「吃掉」；键盘用户（Tab + Enter）不受影响
    document.addEventListener('pointerup', (event) => {
      const button = event.target instanceof Element ? event.target.closest('button') : null;
      if (button) button.blur();
    });
  }

  ns.app = {
    setOrder(order) {
      if (!['desc', 'asc'].includes(order)) throw new Error(`setOrder：未知的排序方式「${order}」。`);
      if (order === state.order) return;
      state.order = order;
      loadScene({ step: 1 }); // 停在「排序后」那一步，立刻看到两种排序的差别
    },
  };

  function init() {
    Object.entries(IDS).forEach(([key, id]) => {
      dom[key] = document.getElementById(id);
      if (!dom[key]) throw new Error(`页面缺少 #${id} 元素。`);
    });
    const first = ns.data.PRESETS[0];
    state.envelopes = first.envelopes;
    dom.input.value = ns.data.formatEnvelopes(first.envelopes);
    ['restart', 'prev', 'play', 'next'].forEach((name) => dom[name].append(ns.util.icon(name)));
    player = ns.createPlayer({ onChange: renderStep, onPlayState: setPlayButton });
    player.setSpeed(Number(dom.speed.value));
    buildPresets();
    buildTabs();
    wireControls();
    const target = readHash();
    if (target) state.sceneId = target.sceneId;
    loadScene({ fresh: true, step: target ? target.step : 0 });
    showMessage(describeData(), false);
  }

  function showFatal(error) {
    console.error(error);
    let node = document.getElementById('fatal');
    if (!node) {
      node = ns.util.el('div', 'fatal');
      node.id = 'fatal';
      node.setAttribute('role', 'alert');
      document.body.prepend(node);
    }
    node.textContent = `页面出错：${error.message}`;
  }

  function boot() {
    try {
      init();
    } catch (error) {
      showFatal(error);
    }
    window.addEventListener('error', (event) => {
      if (event.error || event.message) showFatal(event.error || new Error(event.message));
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(globalThis.X354 = globalThis.X354 || {});
