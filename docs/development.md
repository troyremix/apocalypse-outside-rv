# 窗外是末日 · 开发指南

[项目首页](../README.md) · [自动测试](../tests/) · [更新记录](changelog.md)

《窗外是末日》是游戏名，07 号房车是玩家的车，雪幕是当前版本名。GitHub 仓库与 npm 包使用 `apocalypse-outside-rv`。游戏内的存档键、试玩导出标识和既有 Git 标签保留原值。

## 构建

使用 Node.js 22 或更高版本，在仓库根目录执行以下命令。

```sh
npm ci
npm run build
npm test
```

[构建脚本](../build.cjs) 将游戏打包成根目录的 `窗外是末日·雪幕.html`。也可运行 `node build.cjs ../preview.html` 在仓库外生成预览。浏览器运行游戏无需服务器。请在源码里修改功能，再构建并提交对应的离线文件。

本机存档可能随文件路径和浏览器变化。换文件前请在 **B → 旅记 → 导出存档** 备份。雪幕与早期版本分开保存，具体见[游玩指南](player-guide.md)。

## 从功能找到代码

| 目录 | 内容 |
| --- | --- |
| [core](../src/core/) | 初始化、游戏主循环、输入、材质、光照和声音 |
| [cabin](../src/cabin/) | 房车内饰、手部动作、桌面物件、车窗与温室 |
| [world](../src/world/) | 驻地、断桥、索道及沿途地标 |
| [weather](../src/weather/) | 天气时钟、雨雪、积霜和窗面效果 |
| [encounters](../src/encounters/) | 洪水、灰烬、隔离区和其他险情演出 |
| [travel](../src/travel/) | 自动行驶、路边停靠与无人机 |
| [systems](../src/systems/) | 存档、经济、建造、驻地、支线和小游戏 |
| [ui](../src/ui/) | 页面模板、样式、今日行程、自由探索、手记和窗边界面 |
| [diagnostics](../src/diagnostics/) | 自愿试玩记录和本机性能采样 |

纯逻辑系统正按增量方式迁移为标准 ES Modules（`.mjs`）：当前已独立抽离 [`side-stories.mjs`](../src/systems/side-stories.mjs)、[`memory-game.mjs`](../src/systems/memory-game.mjs)、[`settlements.mjs`](../src/systems/settlements.mjs)、[`charging.mjs`](../src/systems/charging.mjs)、[`day-plan.mjs`](../src/systems/day-plan.mjs)、[`workshop.mjs`](../src/systems/workshop.mjs)、[`narrative.mjs`](../src/systems/narrative.mjs) 与 [`rv-mods.mjs`](../src/systems/rv-mods.mjs) 八个核心纯逻辑模块，它们不依赖隐式闭包全局变量，可直接在 Node 离线测试中导入；对应的 `.js` 文件保留为薄适配层（及局部 UI 视图），由 `build.cjs` 在顶层 `import` 后经 `esbuild` 统一打包为单文件离线产物。其余渲染与交互脚本按 [src/modules.json](../src/modules.json) 的顺序拼接，共享 `awake()` 的局部变量。新增模块要登记在使用它的初始化代码之前。模板在 [src/ui/index.html](../src/ui/index.html)，正式游玩请打开构建后的文件。

构建时会嵌入 1 张无损材质图集（`atlas.png`，保留法线/粗糙度实时采样精度）、10 张高质量 JPEG 远景图、4 张自由探索照片、6 张驻地日夜实景、界面样式和 Three.js 许可。纹理索引和菜单照片顺序在 `build.cjs` 中定义。参考图不会嵌入。Three.js 的 MIT 许可见 [THREE-LICENSE.txt](../THREE-LICENSE.txt)。

## 模块协作

- [行程模型](../src/systems/day-plan.js)从旅程时间、驻地进度和库存生成当日建议。`agenda` 只记当日主题、地点、用餐标记与计数起点。旧档在读取时补齐，换日或换驻地时由 `updateRoad` 更新。[行程界面](../src/ui/day-plan.js)的预览选择不入档。所有行动仍走手册的原有结算流程。

- [充电模型](../src/systems/charging.js)管理设备、线材、分配和充电结算。[充电面板](../src/ui/charging.js)处理选购、配线、前台计时及近景，[车内模型](../src/cabin/charging-station.js)根据同一功率读数更新桌面。旧档缺失 `usb` 时使用默认随身设备，不改变卫星手机电量。

- `src/core/init.js` 初始化 WebGL 2，加载材质资源。`src/core/materials.js` 提供纹理和造型辅助函数。`src/core/lighting.js` 管理光照、分辨率、屏幕空间环境光遮蔽和后期。
- `src/systems/survival.js` 管理经济和存档。`src/systems/settlements.js` 保留三处驻地工程、险情及回收队列。`src/travel/roadside-stops.js` 提供沿途地图和八处发现。本版使用 weather.rover07.snowlight.v3。仅当新键不存在时读取 v2，校验成功后写入独立副本，旧键不动。新增可选字段需登记到读取模型，旧版无法解释的变更应升级版本号。未能解析的记录会受到写保护。
- `src/cabin/structure.js`、`src/cabin/desk.js`、`src/cabin/lounge.js`、`src/cabin/kitchen.js`、`src/cabin/cockpit.js` 构建车厢。`src/cabin/interactions.js`、`src/cabin/furniture.js`、`src/cabin/supper.js`、`src/cabin/interior-sets.js` 管理交互摆件、装配、料理和成套内饰。`src/cabin/cat.js` 提供猫咪，`src/cabin/greenhouse.js` 处理温室、侧门和扩建区域碰撞。
- `src/weather/weather-clock.js`、`src/weather/exterior.js`、`src/encounters/hazards.js`、`src/world/ruins.js` 形成天空、地面、水体、窗面、天气与室外事件。`src/world/signal-lights.js` 配合 `src/world/lit-windows.js` 让驻地响应行动。`src/encounters/aftermath.js` 为最近的灾害生成各自的遗迹。`src/cabin/cargo-drawer.js` 渲染回收舱，`src/cabin/window-wipe.js` 负责在玻璃自身坐标里擦掉水汽。`src/world/roadside-landmarks.js` 按地点生成沿途三维地标。`src/world/forest-road.js` 绘制温室外的林线。`src/encounters/quarantine.js`、`src/cabin/instruments.js` 管理新险情的外部模型和车内仪表。
- `src/ui/journal.js` 和 `src/ui/styles/journal.css` 是手册。`src/systems/window-observation.js` 负责窗边线索和纪念物。`src/systems/workshop.js` 管理自动回收与加工，按主动工时结算。`src/systems/radio.js` 负责中继调谐。`src/core/audio.js` 使用 Web Audio 合成环境声、互动反馈和音乐。`src/cabin/cinema.js` 在电脑屏幕实时绘制短片。
- `src/travel/driving.js` 实现松岭与北港之间的自动行驶，`src/travel/drone.js` 渲染独立的无人机搜索区域。`src/ui/comfort-settings.js` 提供巡游、混音和舒适选项。`src/core/controls.js`、`src/core/game-loop.js` 处理输入、相机与主循环。
- `src/world/post-office.js` 生成松岭邮局立面、楼梯、受损屋顶和受风驱动的邮旗。`src/weather/exterior.js` 记录贴在玻璃坐标系下的三次呼气，叠加可擦除的内侧水汽。`src/ui/window-desk.js` 管理靠窗相机与实体交互。窗边操作调用与手册相同的交易和存档逻辑。
- `src/systems/memory-game.js` 校验牌序、已配对的位掩码和单张翻牌。`src/ui/window-desk.js` 在两块电脑屏幕的实际纹理上绘图，用投影矩阵对齐触控和键盘按钮，并处理喝茶、放大与抬头。样式在 `src/ui/styles/window-desk.css`。
- `src/diagnostics/playtest.js` 是自愿开启的独立试玩模式。`src/diagnostics/benchmark.js` 在三种负载下记录帧间隔。两者都不上传数据。
- `src/systems/side-stories.js` 负责两条支线的存档校验、资源结算与防止重复领取。`src/ui/side-stories.js` 负责手记入口与独立参观。`src/ui/observation.js` 使用世界坐标投影和滑杆，在同一车窗前操作。样式在 `src/ui/styles/side-stories.css`。
- `src/world/north-pier.js` 的漂流物、吊臂与船只读取同一个潮汐和演出时钟。`src/world/hillside-grid.js` 负责回路、索道、水轮和居民灯火。`src/cabin/souvenirs.js` 生成船钟与玻璃雪屋。

## 备用供暖

车况结算后低于 55% 时，先从储能里扣除本次应对所需的电量，再使用最多 6 点余电供暖。预览和收据共用这一计算。补给、光伏和自动化仍在之后结算。执行 `node tests/model/heating.cjs` 可核验三种应对选择、车况阈值、低电量与重复事件。

## 原画与试玩

[环境与材质](art/environment.md)记录纹理和编辑关系，[沿途地图](art/roadside.md)记录四幅双场景纹理。早期窗景保存在 [assets/reference](../assets/reference/)。

组织真人试玩与设备复测时，请阅读[主持手册](../playtest/)。仅在参与者同意后导入本机导出的记录。
