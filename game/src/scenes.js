// 四张截图的场景：同一局老老实实玩下去，
// 每天浇水、睡觉、收成熟的、再补种，走到那一天停住——
// 不是摆拍，是同一局按脚本走到不同天数的真实画面。
// 同一个种子永远得到同一帧。
import { CROP_ORDER, TOOL_HOE, TOOL_SEED, TOOL_WATER } from './world.js';
import { CROPS } from './config.js';
import { SCREEN_PLAY } from './render.js';

function moveTo(world, col, row) {
  world.state.farmer.col = col;
  world.state.farmer.row = row;
  world.state.farmer.moving = 0.25;
}

function tillAt(world, col, row) {
  moveTo(world, col, row);
  world.state.farmer.tool = TOOL_HOE;
  world.useTool();
}

function sowAt(world, col, row, kind) {
  const state = world.state;
  const plot = world.plotAt(col, row);
  if (plot === null || !plot.tilled || plot.crop !== null) return false;
  if (state.seeds[kind] <= 0) {
    if (state.coins < CROPS[kind].seedPrice) return false;
    world.buySeed(kind);
  }
  if (state.seeds[kind] <= 0) return false;
  moveTo(world, col, row);
  state.farmer.tool = TOOL_SEED;
  state.farmer.seedKind = kind;
  return (world.useTool() & 2) !== 0;
}

function waterAt(world, col, row) {
  moveTo(world, col, row);
  world.state.farmer.tool = TOOL_WATER;
  world.useTool();
}

function waterAllSown(world) {
  for (const plot of world.state.plots) {
    if (plot.crop !== null && !world.isMature(plot)) waterAt(world, plot.col, plot.row);
  }
}

function harvestAllMature(world) {
  for (const plot of world.state.plots) {
    if (world.isMature(plot)) {
      moveTo(world, plot.col, plot.row);
      world.harvest();
    }
  }
}

function tillAll(world) {
  for (const plot of world.state.plots) {
    if (!plot.tilled) tillAt(world, plot.col, plot.row);
  }
}

// 空着的翻好的地按轮换补种，买种子时手里至少留 6 个金币。
function resowEmpty(world) {
  let sown = 0;
  for (const plot of world.state.plots) {
    if (plot.tilled && plot.crop === null) {
      const kind = CROP_ORDER[(plot.col + plot.row + world.state.day) % CROP_ORDER.length];
      if (world.state.seeds[kind] <= 0 && world.state.coins < CROPS[kind].seedPrice + 6) continue;
      if (sowAt(world, plot.col, plot.row, kind)) sown += 1;
    }
  }
  return sown;
}

// 过一天：先收今天早上熟了的、再补种、浇水、睡觉。
// 停在新一天的清晨时，当天熟的作物还没收，正好入镜。
function playOneDay(world) {
  harvestAllMature(world);
  resowEmpty(world);
  waterAllSown(world);
  world.sleep();
}

// 第一天：整片田翻好，播一部分，留几颗种子在手里。
function firstDay(world) {
  tillAll(world);
  const plan = [
    [0, 0, 'radish'], [1, 0, 'radish'], [2, 0, 'radish'],
    [3, 0, 'tomato'], [4, 0, 'tomato'],
    [0, 1, 'radish'], [1, 1, 'tomato'],
    [2, 1, 'pumpkin'], [3, 1, 'pumpkin'],
  ];
  for (const [col, row, kind] of plan) sowAt(world, col, row, kind);
  waterAllSown(world);
  world.sleep();
}

// 从第 1 天玩到第 target 天的清晨（第 1 天已播好）。
function playToDay(world, targetDay) {
  firstDay(world);
  while (world.state.day < targetDay) playOneDay(world);
}

// 第 3 天清晨：萝卜熟了、番茄半大、南瓜刚出苗，锄头在手。
function sceneMorning(world) {
  playToDay(world, 3);
  moveTo(world, 5, 1);
  world.state.farmer.tool = TOOL_HOE;
  return { screen: SCREEN_PLAY };
}

// 第 5 天：番茄开花结果、南瓜长藤，先浇一遍水，地还是湿的。
function sceneWatering(world) {
  playToDay(world, 5);
  waterAllSown(world);
  moveTo(world, 3, 0);
  world.state.farmer.tool = TOOL_WATER;
  return { screen: SCREEN_PLAY };
}

// 第 7 天丰收：南瓜又大又红、萝卜也熟了，篮子满了，金币攒起来了。
function sceneHarvest(world) {
  playToDay(world, 7);
  moveTo(world, 4, 1);
  world.state.farmer.tool = TOOL_HOE;
  return { screen: SCREEN_PLAY };
}

// 第 15 天秋天：金色田野加落叶，季节计数器变成秋天。
function sceneAutumn(world) {
  playToDay(world, 15);
  moveTo(world, 5, 1);
  world.state.farmer.tool = TOOL_HOE;
  return { screen: SCREEN_PLAY };
}

export function stageScene(name, world) {
  world.reset();
  if (name === 'watering') return sceneWatering(world);
  if (name === 'harvest') return sceneHarvest(world);
  if (name === 'autumn') return sceneAutumn(world);
  return sceneMorning(world);
}
