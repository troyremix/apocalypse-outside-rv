# 窗外是末日 · 雪幕版更新记录

[项目首页](../README.md) · [游玩指南](player-guide.md) · [测试方法](../tests/)

下文中的源码路径和测试命令对应当前目录结构。除特别注明外，从仓库根目录运行。

## 07.14.0　/　饮品冷藏层

- 在房车冰箱里给六款[窗边饮品](player-guide.md#饮品冷藏层)留出一层，按 **9** 查看每格温度。可以把半瓶放回冰箱，也可以直接在打开的冰箱里拿起实物。
- 有车电时随旅程时间降温，大瓶更慢。花 1 点车电可以将整层速冷至 4 °C。断电后风扇和照明关闭，饮品缓慢回温。
- 沿用原存档。保存每瓶的实际温度和位置，已有饮品保留原有余量与开封状态。运行 `npm test` 和 `npm run test:fridge` 检查冷藏、取用和存读档。

## 07.13.1　/　饮品握姿

- 重做右手手套的掌心、拇指、四指和袖口，调整握住小罐、大瓶和纸盒时的手势。转动牛奶盒时，指腹随平面和棱角调整。
- 拿起和放下时，手腕跟随瓶身倾角。保留原有饮品、茶杯、擦窗操作和存档格式。

## 07.13.0　/　窗边饮品

- 书桌右侧多了一只木托盘。点桌上的实物或按 **8**，拿起山泉水、可乐、绿茶、牛奶或冷萃。两种容量的山泉水各占一格。
- 可以拖动查看包装，按 **E** 开封或喝一口。瓶盖可以拧回去，拉环会留在开罐后的位置。动作配有车内的旋盖、气泡与吞咽声。
- [每一瓶](player-guide.md#窗边饮品)分别记录余量、开封状态、回温起点和摆放位置。第一口恢复 2 精力。喝完可以自选花 2 至 5 路票换新。
- 沿用原有存档。第一次打开旧旅程会配齐六款饮品。运行 `npm test` 和 `npm run test:drinks` 验证状态与浏览器交互。

## 07.12.1　/　废都观景与旅程存档

- 在[废都观景](player-guide.md#废都观景)时保存、导出或刷新页面，临时的天光、天气和百叶效果不再覆盖旅程中的时刻与设置。
- 今日行程与任务按旅程实际时间推进。观景期间的正常操作照常保存，退出时保留已用时间和任务进度。
- 沿用原有存档格式。旧版已保存的进度不会自动回退。可运行 `npm run test:city-save` 复测。

## 07.12.0　/　今日行程

- **B** 打开今日行程。新旅程从 08:00 开始。五个建议时段串起当天目标、用餐和休息。可以提前做、等到建议时间或在深夜继续活动。
- 行动前展示用途、耗时、所需物资、现有数量和回报。缺料时可直接搜寻、交易或发电。预警时会说明可用设备、消耗及车损。
- 首日从松岭邮局取箱并恢复对楼供电。后续根据进度推荐建造净水器、联络邻居、防护、接通电台及跨驻地旅行等。三个驻地各有昼夜实景。
- 旧版四个入口移至「自由探索」。保留快捷键及旧档日期、库存和奖励记录。详见[游玩指南](player-guide.md#从这里开始)。

## 07.11.1　/　路票余额

- 车内左上角常显当前路票，按 **H** 观景时一起隐藏。手册和整车内饰的余额固定在标题旁，滚动货物或试装选项时也能看见。
- 结算后短暂显示收支。北港归航和枞林长夜在首次演出结束时显示入账金额，重温不会重复提示。
- 读档和切换参观车会直接显示对应余额。价格、奖励与存档格式保持不变。可运行 `npm run test:tickets` 复测。

## 07.11.0　/　窗边充电台

- 按 **4** 或从 **B → 快充** 选购三种多口充电器、三种 USB-C 线材。五件随身数码设备可直接使用。详见[配线方案](player-guide.md#窗边充电台)。
- 支持一键配线、手动限瓦、优先供电、暂停、模拟充电和满电再分配。物品、电量、接线及车电余额随旅程保存。
- 窗边出现可近看的实物充电台。接入的设备、线材、功率和充电灯会随操作变化，插拔和充满有独立音效。
- 原有卫星手机和旧存档逻辑保留。可运行 `npm test` 与 `npm run test:charging` 复测。

## 07.10.2　/　出发与建造

按 B 可以从首页开车、选末日、加固房车或添置装备。有预警时先显示应对方式，点「首页」仍能查看四个入口。行驶、采购和建造沿用已有操作和存档。首页的四张照片来自游戏实景，构建时从 `assets/menu/` 目录嵌入，运行时无需联网。

用 Playwright 和 Chrome 运行 `node tests/progression/departure-menu.cjs "窗外是末日·雪幕.html" ../guide-proof` 检查新档首页、行驶、险情、安装步骤与补货。

## 07.10.1　/　喝茶动作修复

修复站立环视后手臂跟着茶杯多转整圈的问题。可以在书桌前转一圈，重新对准热茶，点击杯子或按 **E** 复测。运行 `node tests/model/sip-turn.cjs` 对比多圈转身前后的杯身、手腕和袖口轨迹。

## 07.10.0　/　雾中巴士回话

按 **X → 病毒静默区 → 追踪预警**，点击窗外的疏散车。拖动指针或用方向键寻台，也可点「自动寻台」。回话后留意车窗逐排亮起。按 X 可重听或选择应对。收听和回话不消耗物资和行动时间。

运行 `node tests/weather/evacuation-bus.cjs "窗外是末日·雪幕.html" ../coach-proof` 检查车身点按、手动调台、存读档、静音竖屏和重温。依赖 Playwright 和 Chrome。三处驻地的应答规则由 `node tests/model/routes.cjs` 验证。

## 07.9.9　/　灰烬来信

打开声音，按 **X → 灰烬天幕 → 追踪预警**。坐在书桌旁等一张纸贴上玻璃。点击它，读一段末班车的故事。按 **1** 进入起居页，缝好听雨帘后按 **1** 切换三种开度。也可以横向拖动帘边。

- `src/encounters/ashfall.js` 中的烟柱、余烬和贴窗纸张共享风场和时间。三地留言按已经安顿的灰烬险情解锁。旧档也能回看，重温不重复发奖。
- `src/cabin/curtains.js` 将帘边的拖动转换为车内距离，放手时写入开度。下摆滞后、台面反光、直达车窗的风雨声随开度变化。电脑观景时临时收帘，退出恢复原样。
- `src/world/viaduct.js` 把坍塌旅馆并入松岭的高架场景。`src/cabin/desk.js`、`src/core/materials.js` 和 `src/cabin/furniture.js` 调整胡桃木清漆、黄铜嵌线、靠枕压褶及盖毯织边。
- 运行 `node tests/model/ashfall.cjs`、`node tests/model/pillow.cjs` 和 `node tests/model/routes.cjs` 检查场景、换色和存档。安装 Playwright 和 Chrome 后，运行 `node tests/cabin/curtains.cjs "窗外是末日·雪幕.html" "../shade-proof"` 检查拖动、滤波、点读与重温。用 `node tests/cabin/window-cloth.cjs "窗外是末日·雪幕.html" "../wipe-proof" --curtains` 和 `node tests/weather/flood.cjs "窗外是末日·雪幕.html" "../line-proof" --curtains` 检查装帘后的擦窗与打捞。

## 07.9.8　/　霜窗回音

按 **M** 打开声音，按 **X → 冻雨封城 → 追踪预警**。趁窗外还没有亮灯，按 **X → 制作暖杯座**。点窗外的大风机，或在预警页呼叫换热站。喝一口茶，留意冰柱和排气口。没有操作时限。

- `src/cabin/mug-warmer.js` 的黄铜旋钮、搪瓷外壳、杯底热环和窗面局部融霜共用保温状态。装好后随车保存，无需工作台。
- `src/encounters/heating-station.js` 管理三个主驻地的换热站、风机拾取和分段应答。呼叫只更新当次冻雨预警，保留原有支援选项。
- `src/encounters/quarantine.js` 驱动隔离门、信号灯、风向袋与尘墙。玻璃、车内采光和声音使用同一组位置和时序。
- 运行 `node tests/model/routes.cjs` 检查制作、扣料、读档与重温。运行 `node tests/model/quarantine.cjs` 检查隔离门和风向袋。安装 Playwright 与 Chrome 后，用 `node tests/cabin/mug-warmer.cjs "窗外是末日·雪幕.html" "../warmer-proof"` 检查书桌旋钮、窗外风机点击和存档。
- 运行 `node tests/weather/audio.cjs "窗外是末日·雪幕.html" --refuge` 检查换热站应答顺序、隔离门落锁次数和尘暴声源的左右移动。

## 07.9.7　/　浮灯夜航

按 **M** 开声音，用 **B → 起居 → 等到入夜** 看夜景。按 **X → 洪峰过境 → 追踪预警**，点窗外带灯的漂流箱两次，听浮索放出、绞盘上紧。按 **X** 处理险情后选择「看窗前浮灯」。再追踪「过境尸群」，看巡检灯扫过反光背心。

- `src/encounters/flood-rescue.js` 以洪水着色器的位移函数采样四角浮力，箱体、浮索、灯光与水面尾流共用位置。洪峰在玻璃、茶面与木纹上留下不同的反光。
- `src/systems/settlements.js` 保留牵引步骤。每站首次处理洪水时可获一盏浮灯。错过手动收索可以使用水密底舱，或在无人机带回这批物资后取得。重复体验不会更改收藏。
- `src/encounters/infected.js` 为临窗的感染者增加救援装备、巡检灯与低闪模式。运行 `node tests/model/infected.cjs` 验证蒙皮后的手掌位置，`node tests/model/routes.cjs` 覆盖 27 种打捞与结算组合。
- 安装 Playwright 与 Chrome 后，运行 `node tests/weather/flood.cjs "窗外是末日·雪幕.html" "../flood-proof"` 检查实际点击、存档、重温和浮灯。运行 `node tests/weather/audio.cjs "窗外是末日·雪幕.html"` 检查扑窗声、水声与雷声。

## 07.9.6　/　风暴断线

在主驻地按 **M** 开声音，按 **X**，在「超级风暴」下选「追踪预警」。看杆顶红灯熄灭、缆线拉住断杆，听木头断裂后的金属余响。错过了可按 **X → 重看折杆**。处理预警后可为这个驻地点亮三盏引路灯。

- `src/encounters/storm-mast.js` 和 `src/encounters/aftermath.js` 共用一套现场模型。回放有独立时钟，只改变画面和声音。杯中倒影由水面法线、窗框位置、杯沿高度和室外照明计算。
- `src/systems/survival.js` 和 `src/systems/settlements.js` 按驻地记录引路灯。未接通的旧存档不增加字段。已安顿过的风暴可直接补灯。
- `node tests/model/storm-mast.cjs` 检查折断、回摆和两次茶面扰动。`node tests/model/routes.cjs` 覆盖三地的结算、费用和读档。安装 Chrome 和 Playwright 后运行 `node tests/weather/storm-mast.cjs "窗外是末日·雪幕.html" "../pole-proof"`，检查离线操作和截图。

## 07.9.5　/　断桥风雪

在松岭按 **M** 打开声音，按 **C** 坐到窗前。看雾先淹过断桥上的末班车，再看窗框的反光和书桌上扫过的冷光。按 **R** 换成雨天，听窗外的雨点从右往左移，按 **T** 喝茶。安装百叶后，用 **V** 比较开合时的风声。

- `src/weather/exterior.js` 中的 `shelterWeather` 同时驱动气流、玻璃、水雾、日光和声音。`src/weather/blizzard.js` 复用分层体积噪声，普通暴雪沿用原有的旅程时钟和资源结算。
- `src/world/viaduct.js` 用一次绘制表现断桥与车体残骸。`src/cabin/desk.js`、`src/core/materials.js` 和 `src/cabin/lounge.js` 更新桌面油润层、陶釉、靠垫和分层织物。
- 在根目录运行 `node tests/model/weather-front.cjs` 可以检查不同帧率的阵风与声像。装有 Playwright 和 Chrome 时可运行 `node tests/weather/audio.cjs "窗外是末日·雪幕.html"` 和 `node tests/weather/rain-shader.cjs`。

## 07.9.4　/　松岭夜班

- `src/world/cable-car.js` 统一管理灯、索道、破损的东站、轿厢和乘客。相机直接读取吊架位置，玩家松开跟随时不暂停行程。座舱积霜和远处候车室的积雪独立渲染。
- `src/ui/window-desk.js` 与 `src/ui/styles/window-desk.css` 根据视口宽高比调节视野，提供手动跟随、净景和可折叠的窗边工具。端杯后从桌面上次实际渲染的位置切回。以上视角均不写入旅程。
- `src/core/audio.js` 从索道行程触发滚轮的两次接触声与停车声，声源坐标取自同一个吊架，并走已有室外混音。
- 在 tests 目录运行 `node travel/panorama.cjs`。需启用 WebGL 2 的本机 Chrome 和 Playwright。可选参数为游戏文件、尚未使用的结果目录。该项离线运行临时浏览器，检查 9 个视口、触控、回灯、跟随、喝茶、重温、声像变化和独立参观退出。输出目录默认名为 panorama。
