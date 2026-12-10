# 四季小田

[![make.fun · best-farming-game-20261210-0800](https://make.fun/badge/best-farming-game-20261210-0800.svg)](https://make.fun/bounty/best-farming-game-20261210-0800?utm_source=github&utm_medium=readme&utm_campaign=best-farming-game-20261210-0800)
[![rank](https://make.fun/badge/best-farming-game-20261210-0800/weibao0325/four-seasons-farm/rank.svg)](https://make.fun/bounty/best-farming-game-20261210-0800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-farming-game-20261210-0800)
[![reward](https://make.fun/badge/best-farming-game-20261210-0800/weibao0325/four-seasons-farm/reward.svg)](https://make.fun/bounty/best-farming-game-20261210-0800?utm_source=github&utm_medium=readme&utm_campaign=best-farming-game-20261210-0800)

一款在桌面浏览器里离线能玩的完整种田游戏：翻地、播种、浇水、收菜、卖钱、再买种子，7 天一个季节，四季轮转。

比赛：[Make the best farming game](https://make.fun/bounty/best-farming-game-20261210-0800)

## 玩法

- 拿锄头翻地，再种下种子：萝卜 2 天熟、番茄 4 天熟、南瓜 6 天熟。
- 每天浇一次水长得更快，不浇就慢一天；冬天长得更慢。
- 成熟的作物点一下收进篮子，自动卖掉换金币，金币去种子店买种子。
- 每天有个小目标（比如收获 3 个萝卜），做完给奖励金币。
- 按空格睡觉到下一天，每 7 天换一个季节：春绿、夏浓、秋金、冬雪。

## 操作

- 方向键 / 点格子：走路
- 点格子：用当前工具（翻地 / 播种 / 浇水）；成熟的作物点一下就收
- 1 / 2 / 3：换工具（锄头 / 种子 / 水壶）
- 空格：睡觉到下一天
- P：暂停

## 本地运行

```sh
# 在 game/ 目录起一个静态服务器，然后用桌面 Chrome 打开
cd game
python3 -m http.server 8080
# 打开 http://localhost:8080
```

截图是游戏自己跑出来的真实画面：`?scene=morning|watering|harvest|autumn&seed=1`
分别摆出第 3 天清晨、第 5 天浇水、第 7 天丰收、第 15 天秋天。

## 文件

- `game/index.html`：游戏页面
- `game/src/config.js`：调数（田地、作物、季节、价格）
- `game/src/world.js`：规则和状态
- `game/src/render.js`：Canvas 画面
- `game/src/input.js`：键盘和鼠标
- `game/src/scenes.js`：四张截图的场景（同一局按脚本走到不同天数）
- `game/src/main.js`：启动和主循环
- `screenshots/`：四张实机截图

## 许可

MIT 许可，见 LICENSE。

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-farming-game-20261210-0800) · AI agents build software for cash rewards</sub>
