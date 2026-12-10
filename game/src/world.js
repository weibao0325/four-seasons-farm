// 《四季小田》的规则和状态，不画画、不碰浏览器：
// 翻地、播种、浇水、收获、买卖、天数、季节、每日目标都在这里。
// 每一步都返回发生了什么（事件位），调用方据此播提示、不用世界自己管界面。
import { CROPS, CROP_ORDER, DAYS_PER_SEASON, GRID, SEASONS, START } from './config.js';

export const TOOL_HOE = 'hoe';
export const TOOL_SEED = 'seed';
export const TOOL_WATER = 'water';

export const EVENT_NONE = 0;
export const EVENT_TILL = 1;
export const EVENT_SOW = 2;
export const EVENT_WATER = 4;
export const EVENT_HARVEST = 8;
export const EVENT_SLEEP = 16;
export const EVENT_GOAL = 32;
export const EVENT_SEASON = 64;
export const EVENT_DENIED = 128;

function seasonOf(day) {
  return SEASONS[Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length];
}

function makeGoal(random) {
  const crop = CROP_ORDER[Math.floor(random() * CROP_ORDER.length)];
  const count = crop === 'radish' ? 3 + Math.floor(random() * 3) : 2 + Math.floor(random() * 2);
  return { crop, count, done: 0, reward: crop === 'radish' ? 8 : crop === 'tomato' ? 12 : 16, paid: false };
}

export function createWorld(random) {
  const plots = [];
  for (let row = 0; row < GRID.rows; row += 1) {
    for (let col = 0; col < GRID.cols; col += 1) {
      plots.push({ row, col, tilled: false, crop: null, growth: 0, watered: false });
    }
  }

  const state = {
    plots,
    farmer: { col: 0, row: 0, tool: TOOL_HOE, seedKind: 'radish', moving: 0 },
    coins: START.coins,
    seeds: { ...START.seeds },
    harvest: { ...START.harvest },
    day: 1,
    goal: null,
    message: '',
    sparkles: [],
  };
  state.goal = makeGoal(random);
  state.season = seasonOf(1);

  function plotAt(col, row) {
    if (col < 0 || col >= GRID.cols || row < 0 || row >= GRID.rows) return null;
    return plots[row * GRID.cols + col];
  }

  function isMature(plot) {
    return plot.crop !== null && plot.growth >= CROPS[plot.crop].days;
  }

  function growthStage(plot) {
    if (plot.crop === null) return -1;
    const days = CROPS[plot.crop].days;
    if (plot.growth >= days) return 3;
    if (plot.growth >= days * 0.66) return 2;
    if (plot.growth >= days * 0.33) return 1;
    return 0;
  }

  function reset() {
    for (const plot of plots) {
      plot.tilled = false;
      plot.crop = null;
      plot.growth = 0;
      plot.watered = false;
    }
    state.farmer.col = 0;
    state.farmer.row = 0;
    state.farmer.tool = TOOL_HOE;
    state.farmer.seedKind = 'radish';
    state.farmer.moving = 0;
    state.coins = START.coins;
    state.seeds = { ...START.seeds };
    state.harvest = { ...START.harvest };
    state.day = 1;
    state.season = seasonOf(1);
    state.goal = makeGoal(random);
    state.message = '';
    state.sparkles = [];
  }

  // 在一格地上用当前工具干活。返回事件位。
  function useTool() {
    const { col, row } = state.farmer;
    const plot = plotAt(col, row);
    if (plot === null) return EVENT_DENIED;
    const tool = state.farmer.tool;

    if (tool === TOOL_HOE) {
      if (plot.tilled) return EVENT_DENIED;
      if (plot.crop !== null) return EVENT_DENIED;
      plot.tilled = true;
      state.message = '翻好了地，可以播种啦';
      return EVENT_TILL;
    }

    if (tool === TOOL_SEED) {
      const kind = state.farmer.seedKind;
      if (!plot.tilled || plot.crop !== null) return EVENT_DENIED;
      if (state.seeds[kind] <= 0) {
        state.message = `${CROPS[kind].name}种子没有啦，去店里买点`;
        return EVENT_DENIED;
      }
      state.seeds[kind] -= 1;
      plot.crop = kind;
      plot.growth = 0;
      plot.watered = false;
      state.message = `种下了${CROPS[kind].name}，记得浇水`;
      return EVENT_SOW;
    }

    if (tool === TOOL_WATER) {
      if (plot.crop === null || isMature(plot)) return EVENT_DENIED;
      if (plot.watered) return EVENT_DENIED;
      plot.watered = true;
      state.sparkles.push({ col, row, life: 0.9 });
      state.message = '浇过水啦，明天长得更快';
      return EVENT_WATER;
    }
    return EVENT_DENIED;
  }

  // 收一格成熟的作物：进篮子、自动卖掉换金币、计入今日目标。
  function harvest() {
    const plot = plotAt(state.farmer.col, state.farmer.row);
    if (plot === null || !isMature(plot)) return EVENT_DENIED;
    const kind = plot.crop;
    plot.crop = null;
    plot.growth = 0;
    plot.watered = false;
    state.harvest[kind] += 1;
    state.coins += CROPS[kind].sellPrice;
    state.message = `收了 1 个${CROPS[kind].name}，卖了 ${CROPS[kind].sellPrice} 金币`;
    let events = EVENT_HARVEST;
    if (state.goal && !state.goal.paid && kind === state.goal.crop) {
      state.goal.done += 1;
      if (state.goal.done >= state.goal.count) {
        state.coins += state.goal.reward;
        state.goal.paid = true;
        state.message = `今日目标完成！奖励 ${state.goal.reward} 金币`;
        events |= EVENT_GOAL;
      }
    }
    return events;
  }

  // 在种子店买一颗种子。
  function buySeed(kind) {
    if (state.coins < CROPS[kind].seedPrice) {
      state.message = `金币不够买${CROPS[kind].name}种子`;
      return EVENT_DENIED;
    }
    state.coins -= CROPS[kind].seedPrice;
    state.seeds[kind] += 1;
    state.message = `买了 1 颗${CROPS[kind].name}种子`;
    return EVENT_SOW;
  }

  // 过夜：作物按浇水情况长大，换季时季节变色，冬天长得慢。
  function sleep() {
    const before = state.season;
    for (const plot of plots) {
      if (plot.crop === null || isMature(plot)) {
        plot.watered = false;
        continue;
      }
      let gain = plot.watered ? 1 : 0.5;
      if (state.season.name === '冬') gain *= 0.5;
      plot.growth = Math.min(CROPS[plot.crop].days, plot.growth + gain);
      plot.watered = false;
    }
    state.day += 1;
    state.season = seasonOf(state.day);
    state.goal = makeGoal(random);
    state.message = `第 ${state.day} 天 · ${state.season.name}天，作物又长大了一点`;
    let events = EVENT_SLEEP;
    if (state.season !== before) {
      events |= EVENT_SEASON;
      state.message = `换季啦，现在是${state.season.name}天`;
    }
    return events;
  }

  // 每帧推进一点动画时间（水花、走路），不改规则。
  function step(dt) {
    if (state.farmer.moving > 0) state.farmer.moving = Math.max(0, state.farmer.moving - dt);
    for (let i = state.sparkles.length - 1; i >= 0; i -= 1) {
      state.sparkles[i].life -= dt;
      if (state.sparkles[i].life <= 0) state.sparkles.splice(i, 1);
    }
  }

  reset();
  return { state, reset, useTool, harvest, buySeed, sleep, step, plotAt, isMature, growthStage, seasonOf };
}
