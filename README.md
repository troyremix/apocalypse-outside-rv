# 07 号房车 · 雪幕版开发包　/　07.10.2

本包提供单机原型源码、美术素材和回归测试。下载并解压仓库，使用支持 WebGL 2 的浏览器打开根目录里的 [窗外是末日·雪幕.html](窗外是末日·雪幕.html)，即可离线游玩。按 **Q → 独立参观 → 松岭雪夜** 体验夜班缆车。具体操作和存档说明见本目录的《游戏指南.md》。

本版作为独立开发分支交付，使用单独的保存键。原版不变。试玩数据与原版分开统计。

## 重新构建

在安装 Node.js 的电脑上，从含有 package.json 的目录执行

```sh
npm ci
node build.cjs
```

可用 `node build.cjs RV.html` 修改产物名称。构建工具需要下载或事先缓存依赖。完成构建后，浏览器运行游戏不依赖服务器。保持原路径和浏览器有助于续用本机存档，换文件前请导出备份。

## 07.10.2　/　出发与建造

按 B 可以从首页开车、选末日、加固房车或添置装备。有预警时先显示应对方式，点「首页」仍能查看四个入口。行驶、采购和建造沿用已有操作和存档。首页的四张照片来自游戏实景，构建时从 guide 目录嵌入，运行时无需联网。

用 Playwright 和 Chrome 运行 `node tests/guide.cjs "窗外是末日·雪幕.html" ../guide-proof` 检查新档首页、行驶、险情、安装步骤与补货。

## 07.10.1　/　喝茶动作修复

修复站立环视后手臂跟着茶杯多转整圈的问题。可以在书桌前转一圈，重新对准热茶，点击杯子或按 **E** 复测。运行 `node tests/sip-turn.cjs` 对比多圈转身前后的杯身、手腕和袖口轨迹。

## 07.10.0　/　雾中巴士回话

按 **X → 病毒静默区 → 追踪预警**，点击窗外的疏散车。拖动指针或用方向键寻台，也可点「自动寻台」。回话后留意车窗逐排亮起。按 X 可重听或选择应对。收听和回话不消耗物资和行动时间。

运行 `node tests/coach.cjs "窗外是末日·雪幕.html" ../coach-proof` 检查车身点按、手动调台、存读档、静音竖屏和重温。依赖 Playwright 和 Chrome。三处驻地的应答规则由 `node tests/routes-model.cjs` 验证。

## 07.9.9　/　灰烬来信

打开声音，按 **X → 灰烬天幕 → 追踪预警**。坐在书桌旁等一张纸贴上玻璃。点击它，读一段末班车的故事。按 **1** 进入起居页，缝好听雨帘后按 **1** 切换三种开度。也可以横向拖动帘边。

- `ashfall.js` 中的烟柱、余烬和贴窗纸张共享风场和时间。三地留言按已经安顿的灰烬险情解锁。旧档也能回看，重温不重复发奖。
- `hush.js` 将帘边的拖动转换为车内距离，放手时写入开度。下摆滞后、台面反光、直达车窗的风雨声随开度变化。电脑观景时临时收帘，退出恢复原样。
- `viaduct.js` 把坍塌旅馆并入松岭的高架场景。`desk.js`、`assets.js` 和 `furnishings.js` 调整胡桃木清漆、黄铜嵌线、靠枕压褶及盖毯织边。
- 运行 `node tests/ashfall.cjs`、`node tests/pillow.cjs` 和 `node tests/routes-model.cjs` 检查场景、换色和存档。安装 Playwright 和 Chrome 后，运行 `node tests/curtain.cjs "窗外是末日·雪幕.html" "../shade-proof"` 检查拖动、滤波、点读与重温。用 `node tests/cloth.cjs "窗外是末日·雪幕.html" "../wipe-proof" --curtains` 和 `node tests/floodline.cjs "窗外是末日·雪幕.html" "../line-proof" --curtains` 检查装帘后的擦窗与打捞。

## 07.9.8　/　霜窗回音

按 **M** 打开声音，按 **X → 冻雨封城 → 追踪预警**。趁窗外还没有亮灯，按 **X → 制作暖杯座**。点窗外的大风机，或在预警页呼叫换热站。喝一口茶，留意冰柱和排气口。没有操作时限。

- `warmbase.js` 的黄铜旋钮、搪瓷外壳、杯底热环和窗面局部融霜共用保温状态。装好后随车保存，无需工作台。
- `frostworks.js` 管理三个主驻地的换热站、风机拾取和分段应答。呼叫只更新当次冻雨预警，保留原有支援选项。
- `horizonwatch.js` 驱动隔离门、信号灯、风向袋与尘墙。玻璃、车内采光和声音使用同一组位置和时序。
- 运行 `node tests/routes-model.cjs` 检查制作、扣料、读档与重温。运行 `node tests/cordon.cjs` 检查隔离门和风向袋。安装 Playwright 与 Chrome 后，用 `node tests/warmer.cjs "窗外是末日·雪幕.html" "../warmer-proof"` 检查书桌旋钮、窗外风机点击和存档。
- 运行 `node tests/ear.cjs "窗外是末日·雪幕.html" --refuge` 检查换热站应答顺序、隔离门落锁次数和尘暴声源的左右移动。

## 07.9.7　/　浮灯夜航

按 **M** 开声音，用 **B → 起居 → 等到入夜** 看夜景。按 **X → 洪峰过境 → 追踪预警**，点窗外带灯的漂流箱两次，听浮索放出、绞盘上紧。按 **X** 处理险情后选择「看窗前浮灯」。再追踪「过境尸群」，看巡检灯扫过反光背心。

- `floatline.js` 以洪水着色器的位移函数采样四角浮力，箱体、浮索、灯光与水面尾流共用位置。洪峰在玻璃、茶面与木纹上留下不同的反光。
- `places.js` 保留牵引步骤。每站首次处理洪水时可获一盏浮灯。错过手动收索可以使用水密底舱，或在无人机带回这批物资后取得。重复体验不会更改收藏。
- `hordeclose.js` 为临窗的感染者增加救援装备、巡检灯与低闪模式。运行 `node tests/hordeclose.cjs` 验证蒙皮后的手掌位置，`node tests/routes-model.cjs` 覆盖 27 种打捞与结算组合。
- 安装 Playwright 与 Chrome 后，运行 `node tests/floodline.cjs "窗外是末日·雪幕.html" "../flood-proof"` 检查实际点击、存档、重温和浮灯。运行 `node tests/ear.cjs "窗外是末日·雪幕.html"` 检查扑窗声、水声与雷声。

## 07.9.6　/　风暴断线

在主驻地按 **M** 开声音，按 **X**，在「超级风暴」下选「追踪预警」。看杆顶红灯熄灭、缆线拉住断杆，听木头断裂后的金属余响。错过了可按 **X → 重看折杆**。处理预警后可为这个驻地点亮三盏引路灯。

- `pole.js` 和 `wakeground.js` 共用一套现场模型。回放有独立时钟，只改变画面和声音。杯中倒影由水面法线、窗框位置、杯沿高度和室外照明计算。
- `survival.js` 和 `places.js` 按驻地记录引路灯。未接通的旧存档不增加字段。已安顿过的风暴可直接补灯。
- `node tests/pole-physics.cjs` 检查折断、回摆和两次茶面扰动。`node tests/routes-model.cjs` 覆盖三地的结算、费用和读档。安装 Chrome 和 Playwright 后运行 `node tests/pole.cjs "窗外是末日·雪幕.html" "../pole-proof"`，检查离线操作和截图。

## 07.9.5　/　断桥风雪

在松岭按 **M** 打开声音，按 **C** 坐到窗前。看雾先淹过断桥上的末班车，再看窗框的反光和书桌上扫过的冷光。按 **R** 换成雨天，听窗外的雨点从右往左移，按 **T** 喝茶。安装百叶后，用 **V** 比较开合时的风声。

- `exterior.js` 中的 `shelterWeather` 同时驱动气流、玻璃、水雾、日光和声音。`snowfield.js` 复用分层体积噪声，普通暴雪沿用原有的旅程时钟和资源结算。
- `viaduct.js` 用一次绘制表现断桥与车体残骸。`desk.js`、`assets.js` 和 `lounge.js` 更新桌面油润层、陶釉、靠垫和分层织物。
- 在根目录运行 `node tests/front.cjs` 可以检查不同帧率的阵风与声像。装有 Playwright 和 Chrome 时可运行 `node tests/ear.cjs "窗外是末日·雪幕.html"` 和 `node tests/precip.cjs`。

## 07.9.4　/　松岭夜班

- `lantern.js` 统一管理灯、索道、破损的东站、轿厢和乘客。相机直接读取吊架位置，玩家松开跟随时不暂停行程。座舱积霜和远处候车室的积雪独立渲染。
- `windowdesk.js` 与 `windowdesk.css` 根据视口宽高比调节视野，提供手动跟随、净景和可折叠的窗边工具。端杯后从桌面上次实际渲染的位置切回。以上视角均不写入旅程。
- `sfx.js` 从索道行程触发滚轮的两次接触声与停车声，声源坐标取自同一个吊架，并走已有室外混音。
- 在 tests 目录运行 `node panorama.cjs`。需启用 WebGL 2 的本机 Chrome 和 Playwright。可选参数为游戏文件、尚未使用的结果目录。该项离线运行临时浏览器，检查 9 个视口、触控、回灯、跟随、喝茶、重温、声像变化和独立参观退出。输出目录默认名为 panorama。

## 源码地图

- `build.cjs` 按顺序拼接游戏模块，调用 esbuild 打包 Three.js，将 11 张 PNG 和界面样式嵌入 HTML。各段共享 `awake()` 内部作用域。`page.html` 是模板。Three.js 的 MIT 许可同时放在 HTML 和 THREE-LICENSE.txt。
- `init.js` 初始化 WebGL 2，加载材质资源。`assets.js` 提供纹理和造型辅助函数。`light.js` 管理光照、分辨率、屏幕空间环境光遮蔽和后期。
- `survival.js` 管理经济和存档。`places.js` 保留三处驻地工程、险情及回收队列。`laybys.js` 提供沿途地图和八处发现。本版保存键为 weather.rover07.snowlight.v2，新字段在旧档读入时补齐。未能解析的记录会受到写保护。
- `cabin.js`、`desk.js`、`lounge.js`、`kitchen.js`、`cockpit.js` 构建车厢。`living.js`、`furnishings.js`、`supper.js`、`interiors.js` 管理交互摆件、装配、料理和成套内饰。`companion.js` 提供猫咪，`extension.js` 处理温室、侧门和扩建区域碰撞。
- `rainfall.js`、`exterior.js`、`hazards.js`、`ruins.js` 形成天空、地面、水体、窗面、天气与室外事件。`crosslights.js` 配合 `warmrooms.js` 让驻地响应行动。`wakeground.js` 为最近的灾害生成各自的遗迹。`parcel.js` 渲染回收舱，`panecloth.js` 负责在玻璃自身坐标里擦掉水汽。`waysideview.js` 按地点生成沿途三维地标。`backroad.js` 绘制温室外的林线。`horizonwatch.js`、`consolekit.js` 管理新险情的外部模型和车内仪表。
- `journal.js` 和 `book.css` 是手册。`window.js` 负责窗边线索和纪念物。`works.js` 管理自动回收与加工，按主动工时结算。`receiver.js` 负责中继调谐。`sfx.js` 使用 Web Audio 合成环境声、互动反馈和音乐。`picturehouse.js` 在电脑屏幕实时绘制短片。
- `journey.js` 实现松岭与北港之间的自动行驶，`flight.js` 渲染独立的无人机搜索区域。`atmos.js` 提供巡游、混音和舒适选项。`controls.js`、`move.js` 处理输入、相机与主循环。
- `postyard.js` 生成松岭邮局立面、楼梯、受损屋顶和受风驱动的邮旗。`exterior.js` 记录贴在玻璃坐标系下的三次呼气，叠加可擦除的内侧水汽。`windowdesk.js` 管理靠窗相机与实体交互。窗边操作调用与手册相同的交易和存档逻辑。
- `pairtable.js` 校验牌序、已配对的位掩码和单张翻牌。`windowdesk.js` 在两块电脑屏幕的实际纹理上绘图，用投影矩阵对齐触控和键盘按钮，并处理喝茶、放大与抬头。样式在 `windowdesk.css`。
- `fieldstudy.js` 是自愿开启的独立试玩模式。`benchmark.js` 在三种负载下记录帧间隔。两者都不上传数据。

- `covedata.js` 负责两条支线的存档校验、资源结算与防止重复领取。`covebook.js` 负责手记入口与独立参观。`coveview.js` 使用世界坐标投影和滑杆，在同一车窗前操作。样式在 `covestyle.css`。
- `northpier.js` 的漂流物、吊臂与船只读取同一个潮汐和演出时钟。`firgrid.js` 负责回路、索道、水轮和居民灯火。`harborshelf.js` 生成船钟与玻璃雪屋。

## 测试

可选。安装 Chrome，在源码根目录执行下列命令。Playwright 仅用于回归测试。脚本离线打开游戏，使用单独的临时浏览器环境，在 `tests` 下生成回归截图和模拟存档。走完公路、长时驻车等测试使用真实时间。

```sh
npm install --no-save --package-lock=false playwright
cd tests
node bywindow.cjs
node reach.cjs
node ear.cjs
node pacing.cjs
node deskJourney.cjs
node touchDesk.cjs
node tabcheck.cjs
node twoports.cjs
node inletVisit.cjs
node campaign.cjs
node pilgrim.cjs
node afterhours.cjs
node travelqa.cjs
```

| 脚本 | 主要检查 |
|---|---|
| bywindow、reach | 从正式新档桌前标记、无人机取件、装配及支付到逐层通电、刷新。另用触摸模拟测试多种视口、百叶、擦窗、取消和确认支付 |
| ear | 读取隔离 Chrome 的 Web Audio 声像和闪电图形数据，验证转头、昼夜、主雷、四声回响和近窗浪击。使用 legacy-fixture.json 初始化测试档 |
| pacing | 在虚拟时钟下核对不同屏幕刷新率的调度、低功耗和跑分采样。真实设备用 frameqa |
| deskJourney、desks、touchDesk | 牌局续玩、首胜奖励、触屏旋转、电脑照片、按键与 336 个牌面中心命中检查 |
| tables | 遍历六对牌共 53,248 种掩码与翻开位置组合，验证导入时不会保留半组配对 |
| pcIdle | 暴风中翻开一张牌并喝茶，真实驻车半小时，导出并刷新比对。重复执行需要指定新的日志名，如 `node pcIdle.cjs ../RV.html second.jsonl` |
| tabcheck、routes-model | 真实浏览器标签冲突、参观隔离、百叶恢复与支线操作排列组合。routes-model 使用本地源码和模拟渲染器 |
| reviewqa | 以虚构输入测试本地记录工具版本、去重和设备名称，不会产生真人测试报告 |
| twoports | 新档迁营、手动及辅助操作、中途保存、两段自然演出、暂停与回放、燃料及电力效果、木架纪念物 |
| inletVisit | 独立参观、横竖屏与小窗、旧存档导入、非法进度、奖励与回充 |
| campaign、integration、guest、seats | 基础 27 件升级、三地中继、导入导出、参观、原有座位和厨房 |
| pilgrim | 新档旧邮局、北港灯船和枞林机组，防止重温刷取、除雾与摆件保存 |
| travelqa、travel-plus | 正反向真实公路、跳过等价性和十次连续迁营 |
| afterhours | 正常新档收集原料、自动航线、温室采收、内饰、猫咪和电影 |
| newwatch、stoptest | 测试存档设置较多资源，加速验证八种预警队列和八个支线停靠点 |
| archiveqa、vault、blackout | 读取旧版测试存档、保护异常记录、异常离开巡游、低电量下的风暴百叶 |
| studyqa、testmobile | 试玩隔离、记录导出、触屏操作和小屏布局 |
| tourbetter、pineview | 巡游、混音、减弱闪光偏好和温室的不同窗景 |
| rainclock、dwell、endurance | 完整三分钟雨势、约 30 分钟和一小时驻车 |
| landcheck、frameplaceqa、wipeqa | 三地对准、开箱、回电与回信，实体相框与除雾条点击，擦窗与留档 |
| entryqa | 普通打开、主动打开试玩说明与性能测试，不自动开始记录 |
| frameqa | 本机三景性能采样和中止恢复 |

真实桌前驻车一小时请运行 `node pcIdle.cjs ../窗外是末日·雪幕.html hour.jsonl 60`，日志名应未被使用。内置跑分时停用普通交互的刷新限制，报告要带 native-rAF 字段并记录所有回调与绘制。不能与 07.9 的限帧数据合并。

如需单独指定测试文件，在 tests 目录执行 `node frameqa.cjs ../RV.html fast`，末尾的 fast 指切换至流畅档。运行性能测试时尽量只开这一项。此处的 JS 堆读数来自浏览器，不能当作显存或整机内存。游戏内置的「本机性能」也可导出测试结果。

## 备用供暖

车况结算后低于 55% 时，先从储能里扣除本次应对所需的电量，再使用最多 6 点余电供暖。预览和收据共用这一计算。补给、光伏和自动化仍在之后结算。执行 `node tests/heating.cjs` 可核验三种应对选择、车况阈值、低电量与重复事件。

## 雪幕的实机验证

- 暴雪从普通驻车状态的窗景手记进入。rainfall.js 使用独立的 1–1800 个十分之一秒的进度。snowfield.js 绘制三层雪雾体、碎雪及积雪近景，exterior.js 按窗面坐标生长霜花，sfx.js 读取同一风力和雪幕强度。雪势停留保留风吹雪和车内声音。
- places.js 处理信号灯制造、灯号进度、雪势与旧档补齐。lantern.js 独立绘制车内信号灯、索道和吊舱。抵达标记在第三个灯号即保存，再读档时缆车已到站，演出可在松岭重看。#snow 进入单独的满配参观车，#playtest 仍先询问是否参与。
- 构建后可在 tests 里运行 node snowClock.cjs 和 node nightLine.cjs。前者按实际时间走完五段天气并切换雨雪。后者用正常界面验证建灯、容错、存档往返、换站、独立参观和缺少元件。再次运行时，请指定游戏文件与新的输出子目录。

## 其他实机验证

- `cupgrip.js` 用带椭圆截面的扫掠曲面建手套、袖口和外套。握杯与按绒布共用袖筒几何。靠窗时的手势跟随 `panecloth.js` 在玻璃上的交点。超出近距范围仍能擦雾，手臂不会跟着无限伸长。`desk.js` 更新杯中液面，`living.js` 控制接触、放下和物资结算。液面是受杯壁约束的近似，未模拟完整流体。
- `exterior.js` 用实例化的四边形画雨，精细和流畅档有不同的实例数。雨丝两端使用相同的出生位置和裁剪条件。普通雪与灰烬保留基础粒子，在雪幕时会淡出部分基础雪点。独立几何测试取同一段顶点着色器和可复现的测试种子，验证九个模拟视角的裁剪边界。
- `cockpit.js` 和 `journey.js` 负责挡风玻璃外侧的雨刷，同一帧更新擦除区域。行程结束时停止待播音源。两段完整行程和两种跳过方式都可以用脚本复测。
- `fieldstudy.js` 单独记录建造后第一次从翻牌主动看向窗外。由动作来源区分按钮、空格、Q 键、点按与拖动。自动喝茶抬头、自动返回电脑和自动入座不计入。记录本身无法判定玩家是否注意到变化。

在源码根目录完成构建后进入 tests 目录。下面的脚本均在本机临时浏览器运行。grip 和 cloth 保存动作帧，需要查看截图判断接触质量。suspend 在本机临时空白配置下启动无界面 Chrome，通过临时回环连接观察 freeze 与 resume，结束后关闭。默认使用 Windows 下的 Chrome，可用 ROVER_TEST_CHROME 指定浏览器程序。该测试无法代表系统睡眠或设备断电。

```sh
node grip.cjs
node cloth.cjs
node precip.cjs
node suspend.cjs
node windscreen.cjs ../窗外是末日·雪幕.html drive-check both
```

## 真人试玩

请阅读 `playtest/主持手册.md`。同目录的本地汇总工具可以读取游戏内自愿导出的试玩记录。真人判定需要实际观察。自动化只验证机制和数据，不计入玩家人数。

## 资源

`原画提示词.md` 记录环境纹理和编辑关系。`沿途地图提示词.md` 对应新加的四幅双场景纹理。两张早期窗景素材作为源资产保留，未打进运行文件。
