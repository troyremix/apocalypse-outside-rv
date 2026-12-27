# 窗外是末日 · 自动测试

[项目首页](../README.md) · [开发指南](../docs/development.md) · [真人试玩](../playtest/)

## 常用命令

在仓库根目录用 Node.js 22 或更高版本运行。先执行一次 `npm ci`，源码变更后执行 `npm run build` 更新离线游戏。

| 命令 | 检查内容 |
| --- | --- |
| `npm test` | [离线模型](model/)的全部测试，包括经济、旧档、供暖、喝茶、天气与帧率调度。无需浏览器 |
| `node tests/performance/render-buffer.cjs` | 用离线 Chrome 核对 1440p、4K、1080p、触控模拟、设置中的实际渲染尺寸、画质切换和存档隔离。帧率另测。 |
| `node --test tests/model/portable-build.cjs` | 比较 LF 与 CRLF 两种源码换行下生成的单文件字节，测试在内存运行 |
| `npm run test:day` | [今日行程](progression/day-plan.cjs)的时段预览、无人机取箱、恢复供电、用餐、建造、短信、缺料、风暴应对及跨夜行动。截图写入 `tests/artifacts/day-plan/` |
| `npm run test:city-save` | [废都观景与存档](progression/city-save.cjs)检查三种天光下的旅程时间、开关灯存档、导出导入、刷新读档、跨日行动、百叶及雪势。截图写入 `tests/artifacts/city-save/` |
| `npm run test:drinks` | [窗边饮品](progression/drinks.cjs)的拿取、开封、饮用、放回和存读档。截图写入 `tests/artifacts/drinks/` |
| `node tests/cabin/lunch-box.cjs` | 四种餐盒封签、实体点取、断电、今日行程、触控与楼上就餐 |
| `node tests/progression/packed-meal.cjs` | 餐盒和餐桌分别留餐、跨夜、存读、扣料、写入失败与单次食用 |
| `npm run test:fridge` | [冰箱饮品](progression/fridge.cjs)的存取、冷藏、断电与读档。截图写入 `tests/artifacts/fridge/` |
| `npm run test:reserve` | [饮品储备抽屉](progression/reserve.cjs)的补货、扩容、取用与读档。截图写入 `tests/artifacts/reserve/` |
| `node tests/progression/winter-menu.cjs` | 两餐补货、试住、设备、电量、折扣、少钱、取消、连点、配额与重开 |
| `node tests/progression/rig-goal.cjs` | 自选改装、合计报价、缺料与补给、跨日、双击、就座、收纳和换目标 |
| `node tests/progression/living.cjs` | 新档加建双舱，键鼠步行往返，补货、带餐、换座、拆装、迁营、导出再导入后重载 |
| `node tests/weather/quiet-front.cjs` | 核对雨雪观景期间和结束后开关随机险情的实际效果 |
| `node tests/cabin/snow-bay.cjs` | 听雪舱试住、工坊扣费、配额回退、真实步行、整舱收起与复装、摇椅拖放、触屏转向、坐姿和参观隔离 |
| `node tests/cabin/cat-rest.cjs` | 小满择暖、占用与空垫视野、回头与画面边缘、手动安置、三套沙发、抚摸呼噜声、旧档与写入回退、触屏和满配隔离 |
| `node tests/cabin/earphones.cjs` | 在离线 Chrome 读取 Web Audio 的频率响应、声像和试听峰值，检查充电、静音、摘下、桌面点取与重载 |
| `node tests/cabin/bed-switch.cjs` | 实物开关与旋钮、天窗瞄准、风雪声、试装与参观、旧档、失败回退、主动休息及昼夜暂停 |
| `node tests/cabin/cabin-rest.cjs` | 试装炉火与手冲、正式安装、连点和读档后每回合精力只计一次 |
| `node tests/progression/save-boundary.cjs` | 需 v07.27.0 标签，隔离切换版本，检查旧页写回、未知字段、导入取消、配额不足和原始档保护 |
| `node tests/cabin/dining-drag.cjs` | 点选灯具、跨餐盘拖动、对比灯移动前后桌面亮度、同侧摆放与端杯 |
| `node tests/cabin/dining-layout.cjs` | 餐桌布置、试坐隔离、旧档、撤销、写入失败、拆装重载、触控、杯盘实物点取 |
| `node tests/cabin/winter-supper.cjs` | 北港雨夜、桌面点击、竖屏触控、餐盘与杯子各自响应 |
| `node tests/cabin/winter-cup.cjs` | 二层餐座试坐保护、书桌与副驾共杯、观景喝饮料、重载与续杯 |
| `node tests/cabin/winter-seat.cjs` | [二层窗边餐座](cabin/winter-seat.cjs)，试坐、安装、就餐、起身、跨层带餐与拆装重载 |
| `node tests/progression/winter-stock.cjs` | [冬储补货单](progression/winter-stock.cjs)，精确补货、试住限制、缺路票、重载和竖屏 |
| `node tests/cabin/winter-room.cjs` | [二层冬储舱](cabin/winter-room.cjs)，免费试住、制造、上下楼、拆装、库存、双舱及竖屏 |
| `node tests/weather/harbor-salt.cjs` | [北港水尺桩](weather/harbor-salt.cjs)，不同驻地、安顿洪峰、风暴遗迹、重温与重载 |
| `node tests/progression/stew.cjs` | [从冰箱备汤](progression/stew.cjs)，取料、放回、端上桌、库存不足、已有餐点与重载 |
| `node tests/cabin/desk-placement.cjs` | [书桌微调](cabin/desk-placement.cjs)，旧档、拖动、方向键、转向、撤销、交换、收纳与竖屏 |
| `node tests/weather/kitchen-window.cjs` | [松岭对楼的厨房](weather/kitchen-window.cjs)，查看恢复供电前后和午后、寒夜、雨夜 |
| `node tests/cabin/phone-photo.cjs` | [随身手机壁纸](cabin/phone-photo.cjs)，拍摄、失败回退、替换与实物显示 |
| `node tests/cabin/reading-lamp.cjs` | [阅读灯](cabin/reading-lamp.cjs)，验证灯座、两档照明、总开关、存档与牌局 |
| `node tests/weather/post-snow.cjs` | [邮局雪檐](weather/post-snow.cjs)，检查风隙、滑落、暂停、读档与资源 |
| `node tests/cabin/glass-trial.cjs` | [原地试装夹层玻璃](cabin/glass-trial.cjs)，验证静音切换、取消、制造、购置与读档 |
| `node tests/cabin/desk-charge-view.cjs` | [侧看充电台](cabin/desk-charge-view.cjs)，验证横竖屏读数、牌面、焦点、净景与窗景返回 |
| `node tests/cabin/card-power.cjs` | [牌桌与快充](cabin/card-power.cjs)，验证翻牌、喝茶、靠窗和看手册不耗电，手动充十分钟、暂停与重开后能量守恒 |
| `npm run test:passenger` | [副驾暖席](cabin/passenger.cjs)试装、实物点击、热饮共用、自动关停、换毯和新旧旅程。截图写入 `tests/artifacts/passenger/` |
| `npm run test:cafe` | [窗边特调](progression/cafe.cjs)的配比、原料消耗、换杯、饮用与读档。截图写入 `tests/artifacts/cafe/` |
| `npm run test:menu` | [今日与自由探索](progression/departure-menu.cjs)的四档视口、行驶、险情、安装与补货。截图和报告写入 `tests/artifacts/menu/` |
| `npm run test:tickets` | [路票余额](progression/tickets.cjs)的车内与手册显示、试装、买卖、零余额、观景、参观及读档。截图写入 `tests/artifacts/tickets/` |
| `node tests/cabin/rocker-throw.cjs` | 听雪舱羊毛毯收放、试住、净景、触屏、喝茶防误触、起身和稳态存档 |
| `node tests/cabin/rocker-drink.cjs` | 听雪舱共享杯量、特调、收折保护与写入失败回退 |
| `node tests/cabin/rocker-tray.cjs` | 茶桌试装、缺料、制作与存储失败回退、收放、触屏、转椅与拆装 |
| `node tests/cabin/bay-cabinet.cjs` | 听雪舱矮柜试摆与制作、旧档、合计缺料、写入失败重试、触屏转向、摆放冲突与整舱拆装 |
| `node tests/cabin/bay-drawer.cjs` | 矮柜实际开合、试住与缺料、最后一锅汤、重试及连按、读档和冬储舱两餐报价 |
| `node tests/cabin/bay-transfer.cjs` | 真实跨舱试摆、取消和中断、搬动失败重试、卸装、起身与阻挡、唯一柜体和库存 |
| `node tests/cabin/craft-bay.cjs` | 工坊试住和报价、真实材料柜、工作台与旧入口、通行及收舱、存储失败重试、旧档 13 项升级到 14 项 |
| `node tests/travel/departure.cjs` | 从工坊发车，温室同时展开。核对存储失败、跨日重试、同区和跨区停车、空油箱返营、充电与作物、双页冲突 |
| `node tests/travel/paired-bays.cjs` | 双侧收放、单侧开合失败回退、快速迁营和停车返回的登舱入口、布局与开合记忆 |
| `node tests/travel/whitebird-visit.cjs` | 白鸟湾独立参观、途中刷新、写入失败、跳过与自然抵达，核对正式存档与旅程费用 |
| `node tests/progression/goal-supplies.cjs` | 三地改装目标就地备料、手摇补电、存储失败回退、折叠工作台和前置舱室计价 |
| `node --test tests/model/cook-save.cjs` | 烹饪的跨日结算、自动生产、保存失败与跨页冲突 |
| `node tests/travel/dam-arrival.cjs` | 松岭至枞林昼夜实跑、并网前后的水轮、途中跳过与快速迁营结算一致 |
| `node tests/travel/lower-pier.cjs` | 北港两档潮位、取消吊运、手飞与自动回收互斥、存储失败、普通飞行与触屏 |
| `node tests/progression/usb-guard.cjs` | 快充留电档位、已付余量、停充与恢复、手动暂停、旧档与小屏 |
| `npm run test:charging` | [窗边充电台](progression/charging.cjs)的选购、换线、限功率、暂停、存读档和实物交互。截图写入 `tests/artifacts/charging/` |
| `npm run test:playtest` | [试玩入口与报告](diagnostics/playtest-reports.cjs)的相对路径、版本校验、去重、导出与恢复 |

除 `npm test` 外，表中命令都需要本机 Chrome 和 Playwright。在仓库根目录执行 `npm install --no-save --package-lock=false playwright`。浏览器使用独立的临时环境，自动化结果不能计入真人试玩人数。

运行 `node tests/progression/first-night.cjs` 验证第一晚的真实操作、留餐和重开、旧档、预警、配额回退与桌灯声画。原无人机路线见 `npm run test:day`。内置性能测试可在 tests 目录用 `node performance/frame-rate.cjs ../窗外是末日·雪幕.html fine --1440p` 指定原生 2560 × 1440。

运行 `node tests/weather/pass-winter.cjs` 验证松岭同机位跨日变化、写入失败、两地往返、重新打开、雨雪切换、旧旅程和邻楼。

`node tests/cabin/window-seal.cjs` 对比雪夜夹层玻璃、灯影、物理窗扣和三个室外声路的截止频率，回归取消、配额失败、旧档、相框和百叶。配合 `tests/cabin/glass-trial.cjs` 覆盖原有购置、制造、横竖屏和重开。

`node tests/progression/chassis.cjs` 验证展开图、共用支架和灯牌、跨午夜逐次与连续备料、险情中断、失败回滚、旧档和收纳。`tests/model/chassis.cjs` 还对照两种大舱的先后顺序、折扣、混合支付和三地库存。

运行 `node tests/progression/food-stow.cjs "窗外是末日·雪幕.html" 输出目录`，实测低头拉开底仓、分柜理货与存储失败恢复、预留汤料、大额旧档、冬储舱实时清架、横竖屏和返回视角。纯分配与边界检查见 `tests/model/pantry-layout.cjs`。

运行 `node tests/progression/galley.cjs "窗外是末日·雪幕.html" 输出目录` 实测灶台瞄准、四道菜、试火搅拌、厚底锅升级、两餐成本、用餐、配额回滚与重开。跨日、空仓与并发写入见 `tests/model/cook-save.cjs`。

运行 `node tests/travel/freight.cjs "窗外是末日·雪幕.html" 输出目录` 检查三地实飞、开箱、近看、五格货舱、自动留样、窄屏和失败回退。用 `node tests/helpers/freight-routes.cjs 输出.json` 导出 144 组同起点的交易模拟，再用 `node tests/travel/freight-pairs.cjs "窗外是末日·雪幕.html" 输出目录` 实跑其中 3 组 9 条路线。模型按指定拿货顺序比较时间，计入往返和手摇补电，不穷举每种配货组合。

- 运行 `node --test tests/model/supply.cjs` 检查清单保护、同一小时多台设备竞争余料、旧排班、温室收放和连续 100 天两餐。运行 `node tests/progression/supply.cjs` 检查实际铜柄、界面、旧存档、写入失败、水电不足、补货续工、声效与两餐。

- `node --test tests/model/bed-book.cjs` 检查旧书签、倒翻、跨页恢复限制和险情。用 `node tests/cabin/bed-book.cjs` 实测购买与缝制、冬被、收书起身、六幅插画、翻页、双击、窄屏、保存失败和重读。用 `node tests/cabin/bed-touch.cjs` 补测 375 × 812 下模拟触控点按。相邻测试为 `tests/cabin/bed-switch.cjs` 和 `tests/cabin/passenger.cjs`。另行单独运行 `node tests/performance/bedtime.cjs`，以 2560 × 1440 记录拉被和翻书时的浏览器回调间隔、长帧和最慢 1% 的均值。

### 雪松汤池

`node tests/cabin/cedar-bath.cjs` 用合成旧档走过舱门，测试入浴、配件安装、拨阀、舀水、写入失败、暂停、起身、读档、折叠与换房。用 `node tests/cabin/bath-touch.cjs` 验证 375 × 812 触控模拟。单独运行 `node tests/performance/bath.cjs` 采集原装汤池首次舀水和循环阀调档的 1440p 帧间隔。模型测试 `tests/model/cedar-bath.cjs` 覆盖动作收益、成本、池边逐毫米通行净距及木勺浸水和归位过程中的间隙。

### 雪夜壁炉茶室

`node tests/cabin/fireside.cjs` 覆盖步行及起居入口、铜柄、同机位火势、余量、续杯、拒绝写入、换座、起身、重开、收舱和换房。`node tests/cabin/fireside-touch.cjs` 在模拟窄屏上从特调换回原杯。`node tests/performance/fireside.cjs` 单独测量 1440p 的调火、举杯与翻壶。模型测试补充了转轴、壶嘴、液流与三种宽度下杯把的轨迹。

## 07.67　温室

运行 `node --test "tests/model/nursery*.cjs"` 验证九种轮种、手动和自动产出、采收柄行程及旧档。单独运行 `node tests/cabin/nursery.cjs`、`node tests/cabin/nursery-touch.cjs`、`node tests/progression/nursery-auto.cjs`，观察选种、储存失败、收舱和自动恢复。关闭其他测试后运行 `node tests/performance/nursery.cjs`，记录 1440p 实景采收间隔。

## 07.68　行动时钟

- `node tests/progression/action-clock.cjs` 保持游戏在前台 168 秒，检查旧预警门槛、插电设备、读档和一次耗时行动。
- `node tests/weather/comfort-round.cjs` 检查旧记录、跨日停机、手动重启、免费重温、三种画幅及存储失败。运行 `node --test tests/model/duty.cjs` 复核三处驻地的三轮记录与资源。
- `node tests/performance/action-clock.cjs` 单独记录 1440p 窗景及触发风暴后的帧间隔。

硬核旅程用 `tests/model/storm-watch.cjs` 检查周期、行动边界和抢修。离线实机运行 `tests/progression/hard-journeys.cjs`、`tests/travel/hard-arrival.cjs` 与 `tests/weather/hard-front.cjs`。后者在 HTML 和输出目录后加 `--idle` 可检查预警时 168 秒前台停留。单独运行 `tests/performance/storm-watch.cjs` 测预警、来袭和故障三场景的 1440p 帧间隔。

配电盒测试在 `tests/cabin/service-box.cjs` 与 `tests/cabin/service-box-touch.cjs`。分别覆盖步行触达、点按、短拖回弹、两条抢修路径、应急照明、写入回滚，以及四种触屏画幅的按钮可点区域。单独运行 `tests/performance/service-box.cjs` 记录主灯切换、合闸和走回过道后的原生 1440p 帧间隔。

成长相册通过 `tests/model/home-prints.cjs` 检查格式、八张上限、旧档和备份容量。离线运行 `tests/progression/home-album.cjs`、`tests/progression/album-lenses.cjs` 和 `tests/progression/album-backup.cjs` 检查首次点灯的前后对照、截图配准、触摸、题字、导出和满册回导。`tests/progression/album-space.cjs` 使用隔离浏览器的实际存储上限，验证六档共存、空间用尽时仍可冲印、释放空间重试和另一页编辑冲突。单独运行 `tests/performance/home-album.cjs` 测原生 1440p 打开相册前后、切换主灯和另存八张的开销。

`tests/travel/keepsake-trip.cjs` 仅用开局物资，经沉没都市和杉林服务区收下两枚旅途纪念章，核对时钟、燃料和重复摆放。`tests/model/fridge-magnets.cjs` 检查满门收藏、沿途解锁、旋转和边界。断网运行 `tests/cabin/fridge-collection.cjs`、`tests/cabin/keepsake-hinge.cjs`、`tests/cabin/fridge-touch.cjs` 与 `tests/progression/fridge-prints.cjs` 检查触摸、门铰链、库存单、照片删除和存档写入失败。单独运行 `tests/performance/fridge-collection.cjs` 检查第一次贴相纸、满门和反复看近景的开销。

## 北港沉降与画布绘制

`node --test tests/model/harbour-days.cjs` 检查 100 天的吊钩深度、堆叠、系泊、灯光时序与上限。`node tests/weather/harbour-days.cjs "窗外是末日·雪幕.html" tests/artifacts/harbour-days` 验证次日写入失败、往返、回读、百叶、昼夜、末次吊装及进港奖励。联跑 weather/harbor-salt、travel/lower-pier、travel/hard-arrival 和 weather/pass-winter。

单独运行 `node tests/performance/harbour-days.cjs "窗外是末日·雪幕.html" tests/artifacts/harbour-perf`。在离线测试页装入前用 `scene-sample.watch` 记录 WebGL 2 默认帧缓冲的全屏三角形提交时间。输出含 `source: webgl2-canvas` 时，mean 与 slowest 按提交间隔计算，callbacks 另记浏览器回调。一般场景脚本未启用此项时沿用回调间隔。两种方法都无法测量实际显示器刷新。

## 枞林覆冰、旧线路及两处支线的保存

- `node --test tests/model/alpine-days.cjs` 检查 100 天的闸口、塔基、绝缘子、断线时点及弧长。断线后不得因两塔靠近再次相连。
- `node tests/weather/alpine-days.cjs "窗外是末日·雪幕.html" tests/artifacts/alpine-days` 记录第 1、11、12、21、100 天的车窗和回访。用已保存的同机位照片检查西闸及塔身亮度差，另比较同一天重载后的位置。仍要人工看水帘、线缆、灯罩、门窗和坝体接缝。
- `node tests/travel/protected-grid.cjs "窗外是末日·雪幕.html" tests/artifacts/protected-grid` 对枞林、北港各做六处存储写满与重试，核对材料、奖励、回放、重开及机组充电。再跑 travel/dam-arrival、travel/side-trips 和 weather/harbour-days。
- 单独运行 `node tests/performance/alpine-days.cjs "窗外是末日·雪幕.html" tests/artifacts/valley-perf`，记录 1440p 西闸早晚、山脊和亮灯时的画布提交间隔。

临水停车点用 `node tests/weather/coast-days.cjs "<离线文件>" "<输出目录>"`。从合成新档看三个日期的四处近景，检查百叶、保存失败后重新回收、进出、读档和洪峰时瞄准。另用 `tests/weather/coast-sky.cjs` 验证临水两站不再有公路车队、回到高速后恢复，并确认首次选择不同动向时不会重新链接着色器，百叶关闭时不会自行升起。原生 1440p 运行 `tests/performance/coast-days.cjs`。另有 `tests/travel/roadside-stops.cjs`，请从独立证据目录运行，它会在当前目录写入截图。

## 极寒高速和云顶观景台

用 `node tests/weather/highway-days.cjs "<离线文件>" "<输出目录>"` 检查第 1、24、100 天的四处近景、旧档、制作与回收的成本和失败回滚、瞄准、返回、重读及百叶。再用 `tests/weather/bridge-night.cjs` 试一次不能保存的过夜和一次成功的过夜，比较第 31、32 天的桥面，检查下一次重开、风雨、物资不足及回收时的栏杆。两站的精细档画布采样用 `tests/performance/highway-days.cjs`，日期和两段桥面的接点由 `tests/model/layby-days.cjs` 检查。

## 雨天的跑道和杉林

用 `node tests/weather/rain-days.cjs "<离线文件>" "<输出目录>"` 检查三个日期的近景、收集、重访、回滚和遮挡。用 `tests/weather/pine-shelter.cjs` 测试第 28 天过夜、瞄准猫窝按 E、写入失败再接上车、回看旧窝、摸猫和旧档迁移。用 `tests/cabin/cat-rest.cjs` 复查触屏、客席和安置。`tests/weather/pine-calls.cjs` 在隔离的 Web Audio 输出里识别叫声的音高变化，检查连续近看、上车应答和离开后的安静。

原生 1440p 的固定窗景用 `tests/performance/rain-days.cjs`。单独运行 `tests/performance/turnout-entry.cjs` 比较转场地图显示期间与关闭后的帧间隔，检查首次进站、回收、摸猫和切换视角是否仍会链接新的渲染程序，明细在 `crossing.json`。

## 午夜放映与静默隔离区

`tests/model/last-turnout.cjs` 使用真实的合批几何检查帐篷形变、车身间距、收集视线和换站后的光源。用 `tests/weather/last-stops.cjs` 检查费用、收集、百叶、写入失败和重访。用 `tests/weather/midnight-reel.cjs` 检查第 25 天的帐篷、第 34 天的海报、硬核第 100 天的两处供电、放映机声音和 48 秒的放映循环。`tests/weather/turnout-touch.cjs` 在 390 × 844 的触摸窗口检查八站的 16 个近景，再横屏和竖屏放映。

用 `tests/weather/turnout-bus.cjs` 在疏散车出现时分别瞄准八个纪念物，从险情页转向车头，关掉面板再按 E 接听。覆盖回话写入失败、重试和重听不重复扣费。

原生 1440p 单独运行 `tests/performance/last-stops.cjs`、`tests/performance/screening.cjs`、`tests/performance/turnout-entry.cjs`。最后一项依次停车 8 次，记录转场遮挡结束后的程序链接、长帧和主线程任务。

## 洪峰里的首批八个停车点

- `node --test tests/model/layby-days.cjs tests/model/turnout-water.cjs` 检查浮台干舷、浮环与瞄准点、退水复位、漂木间距和实景网格净距。
- `node tests/weather/turnout-flood.cjs` 用第 100 天合成档在八站分别瞄准漂流箱和纪念物。包括浮索写入失败、重进、回收、浮灯归属。
- `node tests/weather/floating-porch.cjs` 在服务区、隔离区和商场主动开启洪峰，保存同机位前后截图、接走小满、点灯、退水与重温结果。
- `node tests/weather/flood-reel.cjs` 校验两侧绞盘方位、棘爪声的调度与停止，以及三处主驻地浮灯归属。
- `node tests/weather/flood-touch.cjs` 在 390 × 844 触控模拟下检查硬核洪峰、百叶遮挡、回收、应对时限和重开。
- `node tests/performance/turnout-flood.cjs` 以原生 2560 × 1440 采样四站高水位和两侧绞盘收索时的画布提交。

## 检修步道与过境尸群

- `node --test tests/model/turnout-lanes.cjs tests/model/turnout-water.cjs tests/model/infected.cjs` 检查两向转弯、靴底支撑、停车点实际网格和骨骼蒙皮后的双手、鞋尖与钢板。覆盖精细和流畅两档实例排列。
- `node tests/weather/horde-platform.cjs` 检查三个主驻地的左右视角、N09 靠岸前后、百叶、减弱闪光、应对设备、保存失败及读档。
- `node tests/weather/turnout-horde.cjs` 检查八站查看、拾取、声像、涉水和写入失败。`node tests/weather/horde-touch.cjs` 检查硬核合成旅程的百叶、触控、应对时间及重载。
- `node tests/performance/turnout-horde.cjs` 独立运行。记录四站、三个主驻地和两处窗前的 2560 × 1440 画布提交，检查切换流畅和精细后场景仍可见。追加 `--minute` 后对沉没都市、北港和寂静商场各测满一分钟。比较北港右侧机位的昼夜远景和货柜前衣物明暗。

## 海岸检修步道

- `node --test tests/model/tidal-steps.cjs tests/model/infected.cjs tests/model/turnout-lanes.cjs` 取样两地同一时刻不同位置的水面，检查脚下高度、姿势、转弯间距、残留水纹和实例上限。
- `node tests/performance/turnout-horde.cjs 窗外是末日·雪幕.html tests/artifacts/tidal-bench --minute` 将沉没都市、北港、商场三段延长到一分钟，加测海岸酒店第 1 天和都市第 4 天反复出水的步道。请单独运行。
- `node tests/weather/tidal-steps.cjs` 在第 1 天检查首次触发时是否还会链接新程序，听两处步道上的干湿脚步，比较涨落潮、画质切换和事件结束时的 WebGL 绘制、Web Audio 声部和存档。
- `node tests/weather/turnout-horde.cjs` 对照第 100 天八站脚步声、回收、特写和写入失败恢复。

## 末班车的停运单

- `node tests/weather/ash-ticket.cjs` 检查三站六处取景、三种阅读操作、触控横竖屏、窗帘、百叶、重开与储存失败重试。
- `node tests/weather/ash-ticket.cjs "窗外是末日·雪幕.html" tests/artifacts/ash-stops --stops` 带未读车单看八处临停点的 17 个特写，再回收物资、读纸、安顿险情。偶数站使用合成硬核档。
- `node tests/performance/ash-ticket.cjs "窗外是末日·雪幕.html" tests/artifacts/ash-pace --minute` 单独测量 1440p 下纸张与窗外地标的画面提交间隔，松岭和沉没都市各测一分钟。

## 窗边交易与翻牌

在独立 Chrome 临时上下文中运行。测试仅用脚本当场新建的旅程。真实写满使用一次性填充键，故障注入只拒绝该测试旅程的写操作。

- `node tests/progression/ledger-economy.cjs` 核对旅记导出、当前槽和重开后的商队收支、领物、委托、物资上限、跨夜与另页冲突。
- `node tests/progression/ledger-widgets.cjs` 从手册和电脑两处尝试送电，再查屏幕、试装、暖杯座、听雨帘、储备抽屉以及窄屏重试。
- `node tests/progression/ledger-cards.cjs` 用浏览器实际配额触发第六对保存失败，核对写入次数、上一步的牌面、提示和重试收入。
- `node tests/performance/ledger.cjs` 单独运行。原生 1440p 比较基础电脑和双相册满载时的连续翻牌，测 WebGL 输出提交间隔，并在第六对拒写一次后原位重试。

## 六个旅程与跨页切换

- `node --test tests/model/safe-import.cjs` 逐层添加陌生字段，检查旧版默认值、可选记录和险情名称。
- `node tests/progression/slot-handoff.cjs` 模拟失效迁移、另一页删除、进入前替换、更新、失效版本和最近旅程拒写。
- `node tests/progression/ledger-slots.cjs` 在隔离上下文实际填满本地和本页两种存储，重试导入后核对每个位置。另跑 `ledger-boundary.cjs` 检查交易上限和原件导出。
- `node tests/progression/slot-gates.cjs` 拒绝复制过程中的两次独立写入、在空位中插入另一辆车、拒绝最近旅程标记，逐份比对四种未来记录的导出原文。
- `node tests/progression/slot-notice.cjs` 检查长名字、旧版一次性切换标记和受保护旅程下的按钮与提示。
- 单独运行 `node tests/performance/slot-snow.cjs`，在第 100 天满相册的车中复制为硬核再切回来。分别记录载入用时与开关灯、百叶时的实际画布提交间隔。

## 风暴百叶与窗边提示

- `node tests/model/storm-shutters.cjs` 对七扇实装窗逐帧检查叶片顶边、底梁、节距、可见片数、反向与切档，在 30 至 240 Hz 的六组虚拟时钟上核对声音触发。
- `node tests/cabin/storm-shutters.cjs "窗外是末日·雪幕.html" tests/artifacts/storm-shutters` 在离线隔离页实测未安装、保存失败、开关与反向、居中交互、旅记、重新进入、电脑望窗和 844 × 390 触控。用真实 Web Audio 振荡器的连接时刻检查电机与停机声的间隔。
- `node tests/performance/storm-shutters.cjs "窗外是末日·雪幕.html" tests/artifacts/shutter-pace` 在百日夜雪中连续开合三轮，逐段记录滤波器中间值和实际长帧，另拍无界面状态。
- 另跑 `cabin/bed-switch`、`cabin/window-seal`、`weather/greenhouse`、`cabin/service-box-touch`。单独运行 `tests/performance/slot-snow.cjs` 复测带 14 张照片的两辆车，比较 1440p 画布实际提交间隔。

## 窗边特调与冰箱

- `node tests/model/chiller-view.cjs` 在 13 种宽高比上采样镜头与转动门板、把手和冰箱贴的间距。
- `node tests/model/cafe-pour.cjs` 按毫秒核对三档奶量的落点、高度、流束、最后一滴和托盘时序，检查六种配方只计费一次。
- `node tests/cabin/cup-retry.cjs` 用隔离触控页拒绝写入，再点击原按钮，验证瓶盖、位置、冷柜、换杯、电脑前喝饮料与续杯。最后从同一隔离环境打开第二页，检查旧页无法覆盖新旅程。
- `node tests/progression/drink-quota.cjs` 在临时离线浏览器中实际填满存储，比较原文、导出、开灯重存、重载、重试与正常对照。完整字段的三例可另运行 `node tests/progression/drink-quota.cjs 窗外是末日·雪幕.html tests/artifacts/drink-quota-full --full`。
- `node tests/performance/cafe-pour.cjs` 单独运行，记录首次制作和首口的 1440p 画布提交间隔，核对最后一滴的发声时刻。

## 书桌和夹层窗扣

- `tests/cabin/window-latch.cjs` 在横屏触控下分别点两台电脑旁的轴心、左右刻线和加热键。检查半拨试听、退回、取消、写满、重试、鼠标转头后按 E 及竖屏点屏幕边缘。比较三个室外滤波器与完整旅程。
- `tests/cabin/desk-preserve.cjs` 复现书桌摆放、撤销和阅读灯写入失败，核对下一次正常保存、翻牌、换屏与重开结果。
- `tests/model/desk-footprints.cjs` 按实际中心、角度与缩放核对台面上主要物件的简化接触面。支脚、软线和枝叶仍需看图。另回归 `window-seal`、`desk-placement`、`touch-desk` 与 `reading-lamp`。
- `tests/performance/window-latch.cjs` 单独跑原生 2560 × 1440，分别记录拨动两次窗扣、交替开关桌灯与除雾条的画布提交。

## 极端数量与重新载入

- `tests/model/portable-limits.cjs` 从可读旅程出发，核对 41 次提交与拒绝，逐一再走校验、读档及原文比对。另用 `tests/model/winter-stock.cjs` 检查整箱差一份、最后两份和报价不变但余量改变。
- `tests/progression/capacity-guard.cjs` 在离线临时窗口点补货单、打捞、接线、两条终章和硬核险情，含险情到期的那一锅汤。验证下次继续和再存档。极值是合成输入，不代表日常可以玩到这一轮。
- `tests/performance/storm-watch.cjs` 额外记录实际 WebGL 画布提交，区分预警、灾害抵达与跳闸。

## 风暴里的晚饭

- `node --test tests/model/meal-arc.cjs` 用横竖两种比例采样一楼炖汤。检查勺面进入汤中、返回越过碗口、手套截面避开托盘底板。这个几何测试不涵盖所有袖口、纤维和食材表面。
- `node tests/progression/supper-alarm.cjs` 保留默认节奏，只排定下一场险情。八种险情分别在 23 时同上菜，检查真实触控、鼠标双击、E、J、净景写入失败、警报与三段动作声、读档。
- `node tests/progression/hard-supper.cjs` 用硬核同一段行程分支测试预警、风暴抵达和自动处理到期。保存失败时原样保留，重试只结算一次。
- `node tests/performance/first-supper.cjs` 单独运行。原生 2560 × 1440 下记录风暴夜用餐、取盒再用餐期间的 WebGL 最终提交间隔。另跑 `tests/progression/packed-meal.cjs` 和 `tests/cabin/winter-supper.cjs` 复核早饭与楼上取用。

## 雪封游乐园

- `model/new-turnouts.cjs` 覆盖旧八站里程碑、新旧收藏一起存盘后读回、阻止重复领取和逐日变化。`model/turnout-water.cjs` 从实际批合并网格测量车厢与站台的保守间隙、过道与洪峰打捞路线。
- `weather/wheel-days.cjs` 对照第 1、24、100 天的实拍。模拟装配和回收时写入失败，核对耗材、奖励、白昼夜晚、进出支线、百叶及涨水时回收。
- `travel/wheel-ticket.cjs` 从开局库存出发，在触摸环境检票、重试、重放、收藏、重载，核对竖屏和尸群镜头。`travel/roadside-stops.cjs` 依次访问沿途所有站点。
- 单独运行 `performance/wheel-park.cjs`，测原生 2560 × 1440 下从检票口到点亮轮心的最终画布提交，检查灯声、收集与重放。

## 松岭剧场、断桥积雪与《散场》

| 命令 | 核验内容 |
| --- | --- |
| `node --test tests/model/pass-winter.cjs tests/model/songling-theatre.cjs` | 网格和遮挡边界、日历前后切换、减弱动态、百日雪堆 |
| `node tests/weather/songling-theatre.cjs` | 同一眼位的亮灯、断电、冰挂和雪堆差异，另查百叶和异地驻车 |
| `node tests/travel/recital.cjs` | 车灯与琴音、停止、静音和恢复、模拟存储写满、重读 |
| `node tests/weather/theatre-touch.cjs` | 手机横竖屏模拟、三类险情、音乐音量为零、触控操作 |
| `node tests/performance/playhouse.cjs` | 2560 × 1440 风暴夜里从入曲到尾声的实际提交间隔，单独运行 |

## 北港沉船湾

| 命令 | 核验内容 |
| --- | --- |
| `node --test tests/model/stranded-liner.cjs` | 第 1 至 100 天的几何净空和日历回退，车顶光束方向，六个日子的飞行路径采样 |
| `node tests/weather/stranded-liner.cjs` | 同机位看船体倾斜、烟囱和救生艇，雨天、洪峰、百叶与异地隔离 |
| `node tests/travel/bay-lamp.cjs` | 旧档补齐、工坊制作、模拟写满、探照灯扫射与定焦、实际画面亮度对比、重载 |
| `node tests/travel/bay-gulls.cjs` | 栏杆起落、回声、重复鸣笛、开关声音、合成档不变 |
| `node tests/travel/ferry-dock.cjs` | 完成最后一次打捞，N09 归航、领奖与重新读取 |
| `node tests/weather/ferry-touch.cjs` | 横竖屏触控模拟，在三类险情里取景和鸣笛 |
| `node tests/performance/breakwater.cjs` | 原生 2560 × 1440 风暴、探照灯和海鸥起落时的画布提交，单独运行 |

## 按功能查找

[车内交互](cabin/) · [行驶与驻地](travel/) · [天气与险情](weather/) · [进度与存档](progression/) · [性能](performance/) · [试玩与界面](diagnostics/) · [测试存档](fixtures/)

直接运行单个脚本时，先进入 `tests` 目录，默认读取上一级的离线游戏。下列命令可按需选择。完整行程和长时驻车测试使用真实时间。

```sh
cd tests
node cabin/veranda.cjs
node cabin/window-actions.cjs
node cabin/touch-reach.cjs
node weather/audio.cjs
node model/frame-pacing.cjs
node cabin/desk-session.cjs
node cabin/touch-desk.cjs
node progression/browser-tabs.cjs
node travel/routes.cjs
node travel/side-trips.cjs
node progression/campaign.cjs
node travel/landmarks.cjs
node progression/late-game.cjs
node travel/driving.cjs
```

| 脚本 | 主要检查 |
|---|---|
| [cabin/veranda](cabin/veranda.cjs) | 满配参观车尾书房，检查站立与落座时的手冲、旧热点及唱机。查看 `tests/artifacts/veranda/` 下的 `books.jpg` 和 `filter.jpg` 确认层板支撑、书脊朝向及蒸汽起点 |
| [cabin/window-actions](cabin/window-actions.cjs)、[cabin/touch-reach](cabin/touch-reach.cjs) | 从正式新档桌前标记、无人机取件、装配及支付到逐层通电、刷新。另用触摸模拟测试多种视口、百叶、擦窗、取消和确认支付 |
| [weather/audio](weather/audio.cjs) | 读取隔离 Chrome 的 Web Audio 声像和闪电图形数据，验证转头、昼夜、主雷、四声回响和近窗浪击。使用 fixtures/legacy-save.json 初始化测试档 |
| [model/frame-pacing](model/frame-pacing.cjs) | 在虚拟时钟下核对不同屏幕刷新率的调度、低功耗和跑分采样。真实设备用 performance/frame-rate |
| [cabin/desk-session](cabin/desk-session.cjs)、[cabin/computer](cabin/computer.cjs)、[cabin/touch-desk](cabin/touch-desk.cjs) | 牌局续玩、首胜奖励、触屏旋转、电脑照片、按键与 336 个牌面中心命中检查 |
| [model/memory-game](model/memory-game.cjs) | 遍历六对牌共 53,248 种掩码与翻开位置组合，验证导入时不会保留半组配对 |
| [performance/desk-idle](performance/desk-idle.cjs) | 暴风中翻开一张牌并喝茶，真实驻车半小时，导出并刷新比对。重复执行需要指定新的日志名，如 `node performance/desk-idle.cjs ../RV.html second.jsonl` |
| [progression/browser-tabs](progression/browser-tabs.cjs)、[model/routes](model/routes.cjs) | 真实浏览器标签冲突、参观隔离、百叶恢复与支线操作排列组合。model/routes 使用本地源码和模拟渲染器 |
| [diagnostics/playtest-reports](diagnostics/playtest-reports.cjs) | 以虚构输入测试本地记录工具版本、去重和设备名称，不会产生真人测试报告 |
| [travel/routes](travel/routes.cjs) | 新档迁营、手动及辅助操作、中途保存、两段自然演出、暂停与回放、燃料及电力效果、木架纪念物 |
| [travel/side-trips](travel/side-trips.cjs) | 独立参观、横竖屏与小窗、旧存档导入、非法进度、奖励与回充 |
| [progression/campaign](progression/campaign.cjs)、[progression/integration](progression/integration.cjs)、[progression/guest](progression/guest.cjs)、[cabin/seats](cabin/seats.cjs) | 基础 27 件升级、三地中继、导入导出、参观、原有座位和厨房 |
| [travel/landmarks](travel/landmarks.cjs) | 新档旧邮局、北港灯船和枞林机组，防止重温刷取、除雾与摆件保存 |
| [travel/driving](travel/driving.cjs)、[travel/repeat-trips](travel/repeat-trips.cjs) | 正反向真实公路、跳过等价性和十次连续迁营 |
| [progression/late-game](progression/late-game.cjs) | 正常新档收集原料、自动航线、温室采收、内饰、猫咪和电影 |
| [weather/warnings](weather/warnings.cjs)、[travel/roadside-stops](travel/roadside-stops.cjs) | 测试存档设置较多资源，加速验证八种预警队列和八个支线停靠点 |
| [progression/legacy-save](progression/legacy-save.cjs)、[progression/save-recovery](progression/save-recovery.cjs)、[weather/blackout](weather/blackout.cjs) | 读取旧版测试存档、保护异常记录、异常离开巡游、低电量下的风暴百叶 |
| [diagnostics/playtest](diagnostics/playtest.cjs)、[diagnostics/mobile](diagnostics/mobile.cjs) | 试玩隔离、记录导出、触屏操作和小屏布局 |
| [diagnostics/tour](diagnostics/tour.cjs)、[weather/greenhouse](weather/greenhouse.cjs) | 巡游、混音、减弱闪光偏好和温室的不同窗景 |
| [weather/rain-clock](weather/rain-clock.cjs)、[performance/parking](performance/parking.cjs)、[performance/endurance](performance/endurance.cjs) | 完整三分钟雨势、约 30 分钟和一小时驻车 |
| [travel/settlements](travel/settlements.cjs)、[cabin/photo-frame](cabin/photo-frame.cjs)、[cabin/window-wipe](cabin/window-wipe.cjs) | 三地对准、开箱、回电与回信，实体相框与除雾条点击，擦窗与留档 |
| [diagnostics/entry](diagnostics/entry.cjs) | 普通打开、主动打开试玩说明与性能测试，不自动开始记录 |
| [performance/frame-rate](performance/frame-rate.cjs) | 本机三景性能采样和中止恢复 |

真实桌前驻车一小时请运行 `node performance/desk-idle.cjs ../窗外是末日·雪幕.html hour.jsonl 60`，日志名应未被使用。内置跑分时停用普通交互的刷新限制，报告要带 native-rAF 字段并记录所有回调与绘制。不能与 07.9 的限帧数据合并。

如需单独指定测试文件，在 tests 目录执行 `node performance/frame-rate.cjs ../RV.html fast`，末尾的 fast 指切换至流畅档。运行性能测试时尽量只开这一项。此处的 JS 堆读数来自浏览器，不能当作显存或整机内存。游戏内置的「本机性能」也可导出测试结果。

## 雪幕的实机验证

- 暴雪从普通驻车状态的窗景手记进入。src/weather/weather-clock.js 使用独立的 1–1800 个十分之一秒的进度。src/weather/blizzard.js 绘制三层雪雾体、碎雪及积雪近景，src/weather/exterior.js 按窗面坐标生长霜花，src/core/audio.js 读取同一风力和雪幕强度。雪势停留保留风吹雪和车内声音。
- src/systems/settlements.js 处理信号灯制造、灯号进度、雪势与旧档补齐。src/world/cable-car.js 独立绘制车内信号灯、索道和吊舱。抵达标记在第三个灯号即保存，再读档时缆车已到站，演出可在松岭重看。#snow 进入单独的满配参观车，#playtest 仍先询问是否参与。
- 构建后可在 tests 里运行 node weather/snow-clock.cjs 和 node travel/night-cable-car.cjs。前者按实际时间走完五段天气并切换雨雪。后者用正常界面验证建灯、容错、存档往返、换站、独立参观和缺少元件。再次运行时，请指定游戏文件与新的输出子目录。

## 其他实机验证

- `src/cabin/cup-grip.js` 用带椭圆截面的扫掠曲面建手套、袖口和外套。握杯与按绒布共用袖筒几何。靠窗时的手势跟随 `src/cabin/window-wipe.js` 在玻璃上的交点。超出近距范围仍能擦雾，手臂不会跟着无限伸长。`src/cabin/desk.js` 更新杯中液面，`src/cabin/interactions.js` 控制接触、放下和物资结算。液面是受杯壁约束的近似，未模拟完整流体。
- `src/weather/exterior.js` 用实例化的四边形画雨，精细和流畅档有不同的实例数。雨丝两端使用相同的出生位置和裁剪条件。普通雪与灰烬保留基础粒子，在雪幕时会淡出部分基础雪点。独立几何测试取同一段顶点着色器和可复现的测试种子，验证九个模拟视角的裁剪边界。
- `src/cabin/cockpit.js` 和 `src/travel/driving.js` 负责挡风玻璃外侧的雨刷，同一帧更新擦除区域。行程结束时停止待播音源。两段完整行程和两种跳过方式都可以用脚本复测。
- `src/diagnostics/playtest.js` 单独记录建造后第一次从翻牌主动看向窗外。由动作来源区分按钮、空格、Q 键、点按与拖动。自动喝茶抬头、自动返回电脑和自动入座不计入。记录本身无法判定玩家是否注意到变化。

在源码根目录完成构建后进入 tests 目录。下面的脚本均在本机临时浏览器运行。cabin/cup-grip 和 cabin/window-cloth 保存动作帧，需要查看截图判断接触质量。performance/suspend 在本机临时空白配置下启动无界面 Chrome，通过临时回环连接观察 freeze 与 resume，结束后关闭。默认使用 Windows 下的 Chrome，可用 ROVER_TEST_CHROME 指定浏览器程序。该测试无法代表系统睡眠或设备断电。

```sh
node cabin/cup-grip.cjs
node cabin/window-cloth.cjs
node weather/rain-shader.cjs
node performance/suspend.cjs
node travel/windshield.cjs ../窗外是末日·雪幕.html drive-check both
```

运行 `node tests/progression/journey-slots.cjs` 检查六个旅程位置、图片备份、名称和跨页写入保护。请使用含 v07.27.0、v07.52.0 和 v07.55.1 标签的完整仓库。

运行 `node tests/progression/title-screen.cjs` 验证首页、双页停留五分钟、设置、存档保护和 WebGL 不可用时的导出。普通离线测试使用 `tests/helpers/enter-game.cjs` 点击可见的新旅程或继续按钮。

运行 `node tests/progression/pause-menu.cjs` 检查设备计时、画面冻结、嵌套菜单、保存失败与跨页写入保护，覆盖横竖屏模拟触控。

## 07.91.0　断雪山谷的 41 号列车

- `node --test tests/model/snow-rail.cjs` 检查几何、百日进度、减少动态、收起和重访。
- `node tests/weather/snow-rail.cjs` 用书桌取景，比较首日与百日，复测旧线、西闸、百叶、竖屏和险情。
- `node tests/performance/snow-rail.cjs` 在 1440p 风暴里记录画布提交和声音。

## 07.92.0　外海风场

- `node tests/travel/outer-wind.cjs` 检查行车扣费、旧档、保存失败回退、取件、纪念章、返程、重载、百日变化、洪峰和尸群触控模拟，单独测原生 1440p 风暴。
- `node --test tests/model/fridge-magnets.cjs tests/model/turnout-water.cjs` 检查摆放空间、拾取点、洪水及步道边界。

## 07.93.0　余烬林场

- `node tests/travel/ember-forest.cjs` 检查行车扣费、旧档、保存失败回退、取件、纪念章、返程、重载、百日变化、洪峰和尸群触控模拟，单独测原生 1440p 风暴。
- `node --test tests/model/fridge-magnets.cjs tests/model/turnout-water.cjs` 检查摆放空间、拾取点、洪水及步道边界。

## 07.94.0　雾港花房

- `node tests/travel/glass-garden.cjs` 检查行车扣费、旧档、保存失败回退、取件、纪念章、返程、重载、百日变化、洪峰和尸群触控模拟，单独测原生 1440p 风暴。
- `node --test tests/model/fridge-magnets.cjs tests/model/turnout-water.cjs` 检查摆放空间、拾取点、洪水及步道边界。

## 07.96.0　上车手记与随车指南

运行前用 Node 22 或更新版本执行 `node build.cjs`。以下脚本只使用全新 Chrome 临时上下文与合成旅程，从项目根目录运行。可在命令末尾指定离线文件和截图目录。

- `node tests/progression/first-ride.cjs` 从可见菜单入车、制作、直接点灯、静置、跳过、缺料、写入失败、触控购置、两餐和旧邮局实飞。第一个参数也支持已发布的游戏网址，线上仅跑空档点灯和跳过。
- `node tests/progression/road-guide.cjs` 逐条打开指南，查主菜单、按键、触屏、窄屏、临时参观、跳转、暂停返回、偏好与只读状态。
- `node tests/progression/ride-equivalence.cjs` 以相同新车比较开启和关闭引导的全旅程数据，另测满仓、低电、侧舱和找不到物件。
- `node tests/performance/first-ride.cjs` 单独运行。原生 2560 × 1440 观察有手记时的画布提交、音频状态与净景静置，设备和读数写入测试目录。

## 07.95.0　窗外选景

- `node tests/travel/vista-album.cjs` 从选景进入八个驻车视角。检查照片、日期、夜间、按键、换景、临时取件、触屏布局、存档访问隔离及返回主菜单。
