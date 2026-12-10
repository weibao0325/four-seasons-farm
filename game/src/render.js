// 《四季小田》的全部画面：Canvas 2D 手绘，不用任何外部素材，离线也能跑。
// 1280x480 宽画幅：顶栏是状态，中间是整片田，右边是工具和种子店。
import { CROPS, CROP_ORDER, FOOT, GRID, HUD_HEIGHT, PALETTE, SEASONS, SIDE, VIEW } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';

function plotRect(plot) {
  return {
    x: GRID.x + plot.col * (GRID.cellW + GRID.gap),
    y: GRID.y + plot.row * (GRID.cellH + GRID.gap),
    w: GRID.cellW,
    h: GRID.cellH,
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawLeaf(ctx, x, y, size, color, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, size, size * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// 一株作物，按生长阶段画：苗、半大、开花、成熟。
function drawCrop(ctx, plot, rect, stage, world) {
  const cx = rect.x + rect.w / 2;
  const base = rect.y + rect.h - 12;
  const kind = CROPS[plot.crop];
  if (stage === 0) {
    drawLeaf(ctx, cx - 6, base - 8, 8, kind.leaf, -0.5);
    drawLeaf(ctx, cx + 6, base - 8, 8, kind.leaf, 0.5);
    return;
  }
  if (stage === 1) {
    ctx.strokeStyle = kind.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, base);
    ctx.lineTo(cx, base - 22);
    ctx.stroke();
    drawLeaf(ctx, cx - 9, base - 14, 10, kind.leaf, -0.6);
    drawLeaf(ctx, cx + 9, base - 14, 10, kind.leaf, 0.6);
    drawLeaf(ctx, cx, base - 24, 9, kind.leaf, -0.1);
    return;
  }
  if (stage === 2) {
    ctx.strokeStyle = kind.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, base);
    ctx.lineTo(cx, base - 30);
    ctx.stroke();
    drawLeaf(ctx, cx - 12, base - 18, 12, kind.leaf, -0.6);
    drawLeaf(ctx, cx + 12, base - 18, 12, kind.leaf, 0.6);
    if (plot.crop === 'tomato') {
      ctx.fillStyle = '#ffd54f';
      for (const [dx, dy] of [[-8, -32], [8, -30], [0, -36]]) {
        ctx.beginPath();
        ctx.arc(cx + dx, base + dy, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (plot.crop === 'pumpkin') {
      ctx.strokeStyle = '#7cb342';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, base - 20);
      ctx.quadraticCurveTo(cx - 22, base - 30, cx - 30, base - 16);
      ctx.moveTo(cx, base - 20);
      ctx.quadraticCurveTo(cx + 22, base - 32, cx + 30, base - 18);
      ctx.stroke();
    }
    return;
  }
  // 成熟：果实最大、最上镜。
  if (plot.crop === 'radish') {
    ctx.fillStyle = kind.color;
    ctx.beginPath();
    ctx.ellipse(cx, base - 12, 13, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff8a75';
    ctx.beginPath();
    ctx.ellipse(cx - 4, base - 16, 5, 8, -0.3, 0, Math.PI * 2);
    ctx.fill();
    drawLeaf(ctx, cx - 8, base - 28, 11, kind.leaf, -0.7);
    drawLeaf(ctx, cx + 8, base - 28, 11, kind.leaf, 0.7);
    drawLeaf(ctx, cx, base - 32, 10, kind.leaf, 0);
  } else if (plot.crop === 'tomato') {
    ctx.strokeStyle = kind.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, base);
    ctx.lineTo(cx, base - 34);
    ctx.stroke();
    drawLeaf(ctx, cx - 12, base - 20, 11, kind.leaf, -0.6);
    drawLeaf(ctx, cx + 12, base - 20, 11, kind.leaf, 0.6);
    ctx.fillStyle = kind.color;
    for (const [dx, dy, r] of [[-10, -34, 9], [10, -32, 9], [0, -42, 10]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, base + dy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.arc(cx + dx - 3, base + dy - 3, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = kind.color;
    }
  } else {
    ctx.fillStyle = kind.color;
    ctx.beginPath();
    ctx.ellipse(cx, base - 16, 26, 19, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d84315';
    ctx.lineWidth = 2;
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx, base - 32);
      ctx.quadraticCurveTo(cx + dx - 3, base - 16, cx + dx, base + 1);
      ctx.stroke();
    }
    ctx.strokeStyle = '#558b2f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, base - 34);
    ctx.quadraticCurveTo(cx + 4, base - 42, cx + 10, base - 40);
    ctx.stroke();
    drawLeaf(ctx, cx - 24, base - 30, 10, kind.leaf, -0.8);
  }
}

// 戴草帽的小农夫，站在当前格子上，手里拿着当前工具。
function drawFarmer(ctx, rect, tool, seedKind, moving) {
  const cx = rect.x + rect.w / 2;
  const base = rect.y + rect.h - 6;
  const bob = moving > 0 ? Math.sin(moving * 28) * 2 : 0;
  const y = base + bob;
  // 身体：蓝布衣。
  ctx.fillStyle = '#5b8dd9';
  roundRect(ctx, cx - 15, y - 34, 30, 26, 8);
  ctx.fill();
  // 头和草帽。
  ctx.fillStyle = '#ffdbac';
  ctx.beginPath();
  ctx.arc(cx, y - 42, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.ellipse(cx, y - 48, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx, y - 52, 12, 6, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.arc(cx - 4, y - 43, 1.8, 0, Math.PI * 2);
  ctx.arc(cx + 4, y - 43, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // 手里的工具。
  ctx.strokeStyle = '#8d6e63';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  if (tool === 'hoe') {
    ctx.beginPath();
    ctx.moveTo(cx + 14, y - 30);
    ctx.lineTo(cx + 26, y - 58);
    ctx.stroke();
    ctx.fillStyle = '#9e9e9e';
    ctx.beginPath();
    ctx.moveTo(cx + 26, y - 58);
    ctx.lineTo(cx + 34, y - 48);
    ctx.lineTo(cx + 28, y - 44);
    ctx.closePath();
    ctx.fill();
  } else if (tool === 'water') {
    ctx.fillStyle = '#4aa3df';
    roundRect(ctx, cx + 12, y - 34, 20, 14, 4);
    ctx.fill();
    ctx.strokeStyle = '#4aa3df';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + 30, y - 30);
    ctx.lineTo(cx + 38, y - 20);
    ctx.stroke();
    ctx.fillStyle = '#7cc4ef';
    for (const [dx, dy] of [[40, -14], [44, -8], [38, -6]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, y + dy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    const kind = CROPS[seedKind];
    ctx.fillStyle = '#d7a86c';
    roundRect(ctx, cx + 12, y - 32, 18, 14, 4);
    ctx.fill();
    ctx.fillStyle = kind.color;
    for (const [dx, dy] of [[16, -26], [22, -28], [26, -24]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, y + dy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const scale = { x: 1, y: 1 };

  function fit() {
    const box = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(box.width * dpr);
    canvas.height = Math.round(box.height * dpr);
    scale.x = canvas.width / VIEW.width;
    scale.y = canvas.height / VIEW.height;
  }

  function drawSky(season, day) {
    const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
    grad.addColorStop(0, season.skyTop);
    grad.addColorStop(1, season.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    // 太阳。
    ctx.fillStyle = '#fff176';
    ctx.beginPath();
    ctx.arc(1180, 34, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 241, 118, 0.35)';
    ctx.beginPath();
    ctx.arc(1180, 34, 30, 0, Math.PI * 2);
    ctx.fill();
    // 云。
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const [x, y, s] of [[180, 26, 1], [520, 18, 0.7], [900, 30, 0.85]]) {
      ctx.beginPath();
      ctx.ellipse(x, y, 34 * s, 12 * s, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 22 * s, y + 3, 24 * s, 10 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (season.name === '秋') {
      ctx.fillStyle = '#e07840';
      for (const [x, y] of [[240, 120], [700, 90], [1120, 150], [420, 200]]) {
        ctx.save();
        ctx.translate(x + ((day * 7) % 12), y);
        ctx.rotate(0.6);
        ctx.fillRect(-4, -3, 8, 6);
        ctx.restore();
      }
    }
    if (season.name === '冬') {
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      for (const [x, y] of [[200, 100], [560, 60], [980, 110], [120, 300], [760, 250]]) {
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawHud(state) {
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, 16, 8, VIEW.width - 32, HUD_HEIGHT - 16, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.textBaseline = 'middle';
    // 天数 / 季节。
    ctx.font = `bold 22px ${PALETTE_FONT}`;
    ctx.fillText(`第 ${state.day} 天 · ${state.season.name}天`, 36, 30);
    // 金币。
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(268, 30, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff8e1';
    ctx.font = `bold 14px ${PALETTE_FONT}`;
    ctx.fillText('¥', 262, 31);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 20px ${PALETTE_FONT}`;
    ctx.fillText(`${state.coins}`, 286, 30);
    // 种子库存。
    ctx.font = `18px ${PALETTE_FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('种子', 360, 30);
    ctx.fillStyle = PALETTE.ink;
    let x = 410;
    for (const kind of CROP_ORDER) {
      ctx.fillStyle = CROPS[kind].color;
      ctx.beginPath();
      ctx.arc(x, 30, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.ink;
      ctx.fillText(`${CROPS[kind].name}×${state.seeds[kind]}`, x + 10, 30);
      x += 96;
    }
    // 收获篮子。
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('篮子', x + 6, 30);
    x += 56;
    ctx.fillStyle = PALETTE.ink;
    for (const kind of CROP_ORDER) {
      ctx.fillText(`${CROPS[kind].name}×${state.harvest[kind]}`, x, 30);
      x += 92;
    }
    // 今日目标。
    const goal = state.goal;
    ctx.fillStyle = goal.paid ? '#6a9e4f' : '#b26a00';
    ctx.font = `bold 17px ${PALETTE_FONT}`;
    ctx.fillText(
      goal.paid
        ? `今日目标完成 ✓`
        : `今日目标：收获 ${goal.count} 个${CROPS[goal.crop].name}（${goal.done}/${goal.count}）`,
      1010, 30,
    );
  }

  function drawField(state, world) {
    // 草地底。
    ctx.fillStyle = state.season.grass;
    roundRect(ctx, 20, 62, GRID.x + GRID.cols * (GRID.cellW + GRID.gap) - GRID.gap + 12, 356, 16);
    ctx.fill();
    for (const plot of state.plots) {
      const rect = plotRect(plot);
      ctx.fillStyle = plot.tilled ? (plot.watered ? PALETTE.tilledWet : PALETTE.tilled) : PALETTE.untilled;
      roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
      ctx.fill();
      if (plot.tilled) {
        ctx.strokeStyle = 'rgba(0,0,0,0.18)';
        ctx.lineWidth = 2;
        for (let i = 1; i <= 3; i += 1) {
          ctx.beginPath();
          ctx.moveTo(rect.x + 10, rect.y + (rect.h / 4) * i);
          ctx.lineTo(rect.x + rect.w - 10, rect.y + (rect.h / 4) * i);
          ctx.stroke();
        }
      }
      if (plot.watered) {
        ctx.fillStyle = 'rgba(74, 163, 223, 0.5)';
        for (const [dx, dy] of [[20, 14], [60, 26], [104, 16]]) {
          ctx.beginPath();
          ctx.arc(rect.x + dx, rect.y + dy, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (plot.crop !== null) drawCrop(ctx, plot, rect, world.growthStage(plot), world);
      if (world.isMature(plot)) {
        ctx.fillStyle = 'rgba(255, 213, 79, 0.9)';
        ctx.font = `bold 13px ${PALETTE_FONT}`;
        ctx.fillText('可收！', rect.x + rect.w - 52, rect.y + 16);
      }
      if (state.season.name === '冬' && plot.tilled) {
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.beginPath();
        ctx.ellipse(rect.x + 14, rect.y + 8, 16, 4, 0, 0, Math.PI * 2);
        ctx.ellipse(rect.x + rect.w - 14, rect.y + 10, 14, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // 当前格子的框。
    const here = plotRect(state.plots[state.farmer.row * GRID.cols + state.farmer.col]);
    ctx.strokeStyle = '#fff8e1';
    ctx.lineWidth = 3;
    roundRect(ctx, here.x - 3, here.y - 3, here.w + 6, here.h + 6, 12);
    ctx.stroke();
    // 水花。
    for (const s of state.sparkles) {
      const rect = plotRect(state.plots[s.row * GRID.cols + s.col]);
      ctx.fillStyle = `rgba(124, 196, 239, ${Math.max(0, s.life)})`;
      for (const [dx, dy] of [[40, 20], [66, 30], [92, 18]]) {
        ctx.beginPath();
        ctx.arc(rect.x + dx, rect.y + dy, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    drawFarmer(ctx, here, state.farmer.tool, state.farmer.seedKind, state.farmer.moving);
  }

  function drawSide(state, world) {
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, SIDE.x, SIDE.y, SIDE.width, SIDE.height, 14);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.textBaseline = 'middle';
    ctx.font = `bold 18px ${PALETTE_FONT}`;
    ctx.fillText('工具', SIDE.x + 18, SIDE.y + 24);
    const tools = [
      { id: 'hoe', label: '锄头 · 翻地', active: state.farmer.tool === 'hoe' },
      { id: 'seed', label: `种子 · 种${CROPS[state.farmer.seedKind].name}`, active: state.farmer.tool === 'seed' },
      { id: 'water', label: '水壶 · 浇水', active: state.farmer.tool === 'water' },
    ];
    tools.forEach((tool, i) => {
      const y = SIDE.y + 48 + i * 40;
      ctx.fillStyle = tool.active ? '#ffe082' : '#f3e5c8';
      roundRect(ctx, SIDE.x + 18, y, 150, 30, 8);
      ctx.fill();
      ctx.fillStyle = PALETTE.ink;
      ctx.font = `16px ${PALETTE_FONT}`;
      ctx.fillText(tool.label, SIDE.x + 28, y + 16);
    });
    ctx.font = `bold 18px ${PALETTE_FONT}`;
    ctx.fillText('种子店', SIDE.x + 196, SIDE.y + 24);
    CROP_ORDER.forEach((kind, i) => {
      const y = SIDE.y + 48 + i * 40;
      ctx.fillStyle = '#f3e5c8';
      roundRect(ctx, SIDE.x + 196, y, 150, 30, 8);
      ctx.fill();
      ctx.fillStyle = CROPS[kind].color;
      ctx.beginPath();
      ctx.arc(SIDE.x + 210, y + 15, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.ink;
      ctx.font = `16px ${PALETTE_FONT}`;
      ctx.fillText(`${CROPS[kind].name}种子 ${CROPS[kind].seedPrice}金币`, SIDE.x + 222, y + 16);
    });
    // 工具和种子切换提示。
    ctx.font = `15px ${PALETTE_FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('按 1 / 2 / 3 换工具，点店里买种子', SIDE.x + 18, SIDE.y + 176);
    ctx.font = `16px ${PALETTE_FONT}`;
    ctx.fillText('手里的种子：点下面换一种', SIDE.x + 18, SIDE.y + 198);
    CROP_ORDER.forEach((kind, i) => {
      const x = SIDE.x + 18 + i * 112;
      ctx.fillStyle = state.farmer.seedKind === kind ? '#ffe082' : '#f3e5c8';
      roundRect(ctx, x, SIDE.y + 212, 100, 30, 8);
      ctx.fill();
      ctx.fillStyle = PALETTE.ink;
      ctx.fillText(`${CROPS[kind].name} ×${state.seeds[kind]}`, x + 10, SIDE.y + 228);
    });
    // 睡觉按钮。
    ctx.fillStyle = '#8d6e63';
    roundRect(ctx, SIDE.x + 18, SIDE.y + 254, 328, 40, 10);
    ctx.fill();
    ctx.fillStyle = '#fff8e1';
    ctx.font = `bold 18px ${PALETTE_FONT}`;
    ctx.fillText('睡觉 · 到下一天（空格）', SIDE.x + 108, SIDE.y + 275);
    // 消息。
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `16px ${PALETTE_FONT}`;
    const message = state.message || '翻地、播种、浇水、收获，攒金币买种子！';
    ctx.fillText(message.slice(0, 26), SIDE.x + 18, SIDE.y + 308);
  }

  function drawFoot() {
    ctx.fillStyle = 'rgba(255, 251, 240, 0.85)';
    roundRect(ctx, 16, FOOT.y, VIEW.width - 32, FOOT.height, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `15px ${PALETTE_FONT}`;
    ctx.textBaseline = 'middle';
    ctx.fillText('方向键 / 点格子：走路　　点格子：用工具　　成熟的作物点一下就收　　空格：睡觉　　P：暂停', 36, FOOT.y + 22);
  }

  function drawTitle(state) {
    ctx.fillStyle = 'rgba(60, 40, 20, 0.45)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, 340, 78, 600, 324, 18);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `bold 52px ${PALETTE_FONT}`;
    ctx.fillText('四季小田', 640, 140);
    ctx.font = `20px ${PALETTE_FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('翻地 · 播种 · 浇水 · 收菜，7 天一个季节', 640, 182);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `19px ${PALETTE_FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText('1. 拿锄头翻地，再种下种子', 420, 232);
    ctx.fillText('2. 每天浇一次水，长得更快', 420, 266);
    ctx.fillText('3. 成熟点一下收进篮子，卖了换金币', 420, 300);
    ctx.fillStyle = '#b26a00';
    ctx.font = `bold 20px ${PALETTE_FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('按空格或点一下开始', 640, 352);
    ctx.textAlign = 'left';
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(60, 40, 20, 0.45)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = 'center';
    ctx.font = `bold 40px ${PALETTE_FONT}`;
    ctx.fillText('暂停中 · 按 P 继续', 640, 240);
    ctx.textAlign = 'left';
  }

  function draw(state, screen, world) {
    ctx.setTransform(scale.x, 0, 0, scale.y, 0, 0);
    ctx.textAlign = 'left';
    drawSky(state.season, state.day);
    drawHud(state);
    drawField(state, world);
    drawSide(state, world);
    drawFoot();
    if (screen === SCREEN_TITLE) drawTitle(state);
    else if (screen === SCREEN_PAUSED) drawPaused();
  }

  fit();
  return { draw, fit };
}

// 字体写在模块里，免得每个 draw 都拼字符串。
const PALETTE_FONT = '"PingFang SC", "Microsoft YaHei", system-ui, sans-serif';
