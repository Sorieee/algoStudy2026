// 步骤播放器：在「不可变步骤快照」之间前进/后退/自动播放。本身不碰 DOM，只通过回调通知。
(function (ns) {
  'use strict';

  const BASE_DELAY = 1600; // 1× 速度下，普通一步停留的毫秒数（步骤可用 hold 加长）

  function createPlayer(handlers) {
    if (typeof handlers.onChange !== 'function') throw new Error('createPlayer：必须提供 onChange 回调。');
    const { onChange, onPlayState } = handlers;
    let steps = [];
    let index = 0;
    let playing = false;
    let speed = 1;
    let timer = null;

    const clamp = (value) => Math.min(Math.max(value, 0), steps.length - 1);
    const emit = () => onChange(steps[index], index, steps.length);

    function setPlaying(next) {
      if (next === playing) return;
      playing = next;
      if (onPlayState) onPlayState(playing);
    }

    function schedule() {
      clearTimeout(timer);
      if (!playing) return;
      timer = setTimeout(tick, (BASE_DELAY * (steps[index].hold || 1)) / speed);
    }

    function tick() {
      if (!playing) return;
      if (index >= steps.length - 1) {
        pause();
        return;
      }
      index += 1;
      const reachedEnd = index >= steps.length - 1;
      if (reachedEnd) pause(); // 先停下再通知，最后一步才会被当成「已暂停」写进地址栏
      emit();
      schedule();
    }

    function pause() {
      clearTimeout(timer);
      setPlaying(false);
    }

    function play() {
      if (index >= steps.length - 1) index = 0; // 已经在最后一步，再按播放就从头来
      setPlaying(true);
      emit();
      schedule();
    }

    function goTo(target) {
      pause();
      index = clamp(target);
      emit();
    }

    function load(nextSteps, startAt) {
      if (!Array.isArray(nextSteps) || nextSteps.length === 0) throw new Error('player.load：步骤列表不能为空。');
      pause();
      steps = nextSteps;
      goTo(startAt || 0);
    }

    function setSpeed(value) {
      if (!(value > 0)) throw new Error(`player.setSpeed：速度必须是正数，收到的是 ${value}。`);
      speed = value;
      schedule();
    }

    return Object.freeze({
      load,
      goTo,
      next: () => goTo(index + 1),
      prev: () => goTo(index - 1),
      play,
      pause,
      toggle: () => (playing ? pause() : play()),
      setSpeed,
      getIndex: () => index,
      getTotal: () => steps.length,
      isPlaying: () => playing,
    });
  }

  ns.createPlayer = createPlayer;
})(globalThis.X354 = globalThis.X354 || {});
