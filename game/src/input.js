// 键盘和鼠标输入：方向键走路，1/2/3 换工具，空格睡觉，P 暂停，点格子用工具。
// 一次性按键（开始、睡觉、暂停）排队成位标记，由主循环一次取走，
// 两帧之间按下的键既不会丢，也不会被算两次。
import { GRID, SIDE } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_SLEEP = 2;
export const ACTION_PAUSE = 4;

const UP = new Set(['ArrowUp', 'KeyW']);
const DOWN = new Set(['ArrowDown', 'KeyS']);
const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const CONFIRM = new Set(['Enter']);
const SLEEP = new Set(['Space']);
const PAUSE = new Set(['KeyP', 'Escape']);

export function createInput(canvas) {
  let up = false;
  let down = false;
  let left = false;
  let right = false;
  let actions = 0;
  let pointer = null;

  window.addEventListener('keydown', (event) => {
    if (UP.has(event.code)) up = true;
    else if (DOWN.has(event.code)) down = true;
    else if (LEFT.has(event.code)) left = true;
    else if (RIGHT.has(event.code)) right = true;
    else if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (SLEEP.has(event.code)) {
      if (!event.repeat) actions |= ACTION_SLEEP;
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else if (event.code === 'Digit1' || event.code === 'Digit2' || event.code === 'Digit3') {
      if (!event.repeat) actions |= 8 << (Number(event.code.slice(-1)) - 1);
    } else return;
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (UP.has(event.code)) up = false;
    else if (DOWN.has(event.code)) down = false;
    else if (LEFT.has(event.code)) left = false;
    else if (RIGHT.has(event.code)) right = false;
  });
  window.addEventListener('blur', () => {
    up = false;
    down = false;
    left = false;
    right = false;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    pointer = {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 480,
    };
  });

  return {
    direction() {
      return { dx: (right ? 1 : 0) - (left ? 1 : 0), dy: (down ? 1 : 0) - (up ? 1 : 0) };
    },
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    takePointer() {
      const taken = pointer;
      pointer = null;
      return taken;
    },
  };
}

// 把一次点按换算成格子、工具按钮、种子按钮或睡觉按钮。
export function hitTest(x, y) {
  if (x >= GRID.x && x < GRID.x + GRID.cols * (GRID.cellW + GRID.gap) - GRID.gap
    && y >= GRID.y && y < GRID.y + GRID.rows * (GRID.cellH + GRID.gap) - GRID.gap) {
    const col = Math.floor((x - GRID.x) / (GRID.cellW + GRID.gap));
    const row = Math.floor((y - GRID.y) / (GRID.cellH + GRID.gap));
    return { kind: 'plot', col, row };
  }
  if (x >= SIDE.x && x < SIDE.x + SIDE.width && y >= SIDE.y && y < SIDE.y + SIDE.height) {
    const localY = y - SIDE.y;
    if (localY >= 48 && localY < 168) {
      const index = Math.floor((localY - 48) / 40);
      if (x < SIDE.x + 168) return { kind: 'tool', index };
      return { kind: 'shop', index };
    }
    if (localY >= 212 && localY < 242) {
      const index = Math.floor((x - SIDE.x - 18) / 112);
      if (index >= 0 && index < 3) return { kind: 'seed', index };
    }
    if (localY >= 254 && localY < 294) return { kind: 'sleep' };
  }
  return { kind: 'none' };
}
