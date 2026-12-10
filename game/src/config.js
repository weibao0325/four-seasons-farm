// 《四季小田》的全部调数都放在这里：画布、田地、作物、季节、价格。
// 画布按 1280x480 的宽画幅设计，截图天然就是评审要的构图。

export const VIEW = { width: 1280, height: 480 };

// 顶部状态栏的高度；田地和侧栏都排在它下面。
export const HUD_HEIGHT = 56;

// 田：6 列 x 4 行，共 24 格。格子是宽扁的田垄，适配 1280x480 的宽画幅。
export const GRID = { cols: 6, rows: 4, x: 32, y: 72, cellW: 132, cellH: 80, gap: 8 };

// 右侧栏：农夫站的地方，也是工具和种子店的位置。
export const SIDE = { x: 884, y: 72, width: 364, height: 336 };

// 底部提示栏。
export const FOOT = { y: 424, height: 44 };

// 三种作物：成熟天数不同，同一屏自然出现苗、半大、成熟三个阶段。
export const CROPS = {
  radish: { name: '萝卜', days: 2, seedPrice: 2, sellPrice: 5, color: '#e2574c', leaf: '#4c9a4c' },
  tomato: { name: '番茄', days: 4, seedPrice: 4, sellPrice: 11, color: '#ef5350', leaf: '#3e8e41' },
  pumpkin: { name: '南瓜', days: 6, seedPrice: 6, sellPrice: 18, color: '#f08a1d', leaf: '#558b2f' },
};
export const CROP_ORDER = ['radish', 'tomato', 'pumpkin'];

// 7 天一个季节，四季轮转。
export const DAYS_PER_SEASON = 7;
export const SEASONS = [
  { name: '春', skyTop: '#ffe9a8', skyBottom: '#cfe8a8', ground: '#8a6b46', soil: '#7a5a38', grass: '#7fbf5a' },
  { name: '夏', skyTop: '#fff3b0', skyBottom: '#a8dba8', ground: '#8a6b46', soil: '#7a5a38', grass: '#3f9e4d' },
  { name: '秋', skyTop: '#ffd98a', skyBottom: '#e8b96a', ground: '#8a6b46', soil: '#6e4f30', grass: '#d9a441' },
  { name: '冬', skyTop: '#dfe9f5', skyBottom: '#f4f7fb', ground: '#8a6b46', soil: '#6e4f30', grass: '#eef2f6' },
];

export const START = {
  coins: 20,
  seeds: { radish: 5, tomato: 3, pumpkin: 2 },
  harvest: { radish: 0, tomato: 0, pumpkin: 0 },
};

export const PALETTE = {
  panel: 'rgba(255, 251, 240, 0.94)',
  panelEdge: '#c9a86a',
  ink: '#4a3220',
  muted: '#8a6f52',
  gold: '#e8a91c',
  water: '#4aa3df',
  tilled: '#6b4a2c',
  tilledWet: '#4e3421',
  untilled: '#9db36a',
};

export const FONT = '"PingFang SC", "Microsoft YaHei", system-ui, sans-serif';
