// 启动和主循环：读输入、推规则、画画面，在标题、游玩、暂停三个界面之间切换。
//
// ?seed=N 固定随机种子；?scene=morning|watering|harvest|autumn（加 &seed=N）
// 直接摆出那一幕、画两遍、立起 window.__shotReady，等截图。
import { TOOL_HOE, TOOL_SEED, TOOL_WATER, createWorld } from './world.js';
import { CROP_ORDER } from './config.js';
import { createRandom } from './random.js';
import { ACTION_CONFIRM, ACTION_PAUSE, ACTION_SLEEP, createInput, hitTest } from './input.js';
import { SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, createRenderer } from './render.js';
import { stageScene } from './scenes.js';

const params = new URLSearchParams(window.location.search);
const scene = params.get('scene');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
// 留给调试和试玩读状态：不影响游玩。
window.__world = world;

function runScene(name) {
  const staged = stageScene(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, staged.screen, world);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let moveCooldown = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    screen = SCREEN_PLAY;
    announce('开始种田：先翻地，再播种。');
  }

  function applyPointer(point) {
    if (point === null) return;
    const hit = hitTest(point.x, point.y);
    const farmer = world.state.farmer;
    if (hit.kind === 'plot') {
      farmer.col = hit.col;
      farmer.row = hit.row;
      farmer.moving = 0.25;
      const plot = world.plotAt(hit.col, hit.row);
      if (plot !== null && world.isMature(plot)) world.harvest();
      else world.useTool();
      return;
    }
    if (hit.kind === 'tool') {
      farmer.tool = [TOOL_HOE, TOOL_SEED, TOOL_WATER][hit.index];
      return;
    }
    if (hit.kind === 'seed') {
      farmer.seedKind = CROP_ORDER[hit.index];
      farmer.tool = TOOL_SEED;
      return;
    }
    if (hit.kind === 'shop') {
      world.buySeed(CROP_ORDER[hit.index]);
      return;
    }
    if (hit.kind === 'sleep') {
      world.sleep();
    }
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & (ACTION_CONFIRM | ACTION_SLEEP) && screen === SCREEN_TITLE) startGame();
    else if (actions & ACTION_SLEEP && screen === SCREEN_PLAY) world.sleep();
    else if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('暂停中。');
    } else if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('继续种田。');
    }
    if (actions & 8) world.state.farmer.tool = TOOL_HOE;
    if (actions & 16) world.state.farmer.tool = TOOL_SEED;
    if (actions & 32) world.state.farmer.tool = TOOL_WATER;
  }

  function handlePointer() {
    const point = input.takePointer();
    if (point === null) return;
    if (screen === SCREEN_TITLE) {
      startGame();
      return;
    }
    if (screen === SCREEN_PLAY) applyPointer(point);
  }

  function handleMove(dt) {
    if (screen !== SCREEN_PLAY) return;
    moveCooldown -= dt;
    if (moveCooldown > 0) return;
    const { dx, dy } = input.direction();
    if (dx === 0 && dy === 0) return;
    const farmer = world.state.farmer;
    farmer.col = Math.min(5, Math.max(0, farmer.col + dx));
    farmer.row = Math.min(3, Math.max(0, farmer.row + dy));
    farmer.moving = 0.25;
    moveCooldown = 0.14;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    handleActions();
    handlePointer();
    handleMove(dt);
    world.step(dt);
    renderer.draw(world.state, screen, world);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('暂停中。');
    }
  });

  announce('四季小田：按空格或点一下开始。');
  requestAnimationFrame(frame);
}

if (scene) runScene(scene);
else runGame();
