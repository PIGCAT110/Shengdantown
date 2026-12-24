# 代码与资产规范

## T29 · 物件美术与检查

src/yard/sculpt.js 提供闭合表面、曲线扫掠与雪脊。birch.js 管白桦，botanical.js 管花木，trim.js 管灯身、雪松与共用收边。按原建造图层合并，远景只能使用对应近景已有的材质。树皮贴图按场景共享。不要在逐帧逻辑里重建曲面。

用 node --test tests/props.test.js 核对非建筑模型。用 node tests/props-browser.js --map --extra 在临时内存镇取三种视角和旋转重进画面。加 --before 时改用留存的 T28 客户端，加 --record 才更新证据。


## T28 · 装饰扩展与回归

新增物件时核对 src/yard/sites.js 尺寸、足迹与名称，维护 decoration.js 模型、decor-icons.js 图标和 streets.js 分类。街景组合、预告、建议位置和自动连灯规则放在 streets.js。planner.js 只负责木箱和交互，street-effects.js 负责三维附件与范围圈。共享模型在退出时释放，动态灯线在替换时释放。

规则跑 node --test tests/streets.test.js tests/free-build.test.js。用 node tests/streets-browser.js 检查双席和四种视口，用 node tests/free-build-browser.js 检查原流程。前者用 evidence/T28/T27-before.html 模拟旧版来访，追加 --record 才更新街景证据。

## T27 · 自由房间

沿用快捷方式对应的构建命令 `node scripts/build.cjs --t26`。模式判断以服务端存档为准，客户端按相同条件显示操作。维护 server/yard.js 与 src/yard/main.js 时同时复测原双签和自由落成。邀请服务在 server/local-invites.js，自动化测试使用第二个回环地址，避免对外开启监听。

规则用 `node --test tests/free-build.test.js`。双席走查用 `node tests/free-build-browser.js`，需要写入证据时追加 --record。

## T26 · 表演与绘制边界

新运动只提供布景、姿态与机位，由 src/corner/main.js 提交到公共 finishPass。双视口必须复测奇数宽高和退出后状态。运动插值放在 src/frost/motion.js。乐谱由 src/rink/recital.js 描述，src/rink/music.js 将乐句交给已有总线，server/recital.js 单独裁定。更改拍点同时核对乐句、音频与触屏提示。

用 node scripts/build.cjs --t26 打包，运行 node --test tests/recital.test.js。浏览器脚本 winter-frames、winter-quality、recital-browser 与既有冰雪回归统一带 --t26。证据采集加 --record，性能基线单独测，录像和多进程样本另记。

## T25 · 花滑验证

`src/rink/course.js` 统一几何、动作时长和目标，`server/ice-dance.js` 只在房间内推进，`src/rink/poses.js` 把两席相对位置转换到原角色的骨骼目标。调节腰部支点、肩膀或站距时，复测手套间距、托举手腕偏差和支撑脚高度。

运行 `node scripts/build.cjs --t25`、`node --test tests/rink.test.js`。浏览器测试 `node tests/rink-browser.js --t25` 默认用单一键盘挑战，分别加 `--free`、`--pair`、`--single` 测双人花滑、双进程和单人三视角。加 `--film` 可录制同屏七站。默认写入 tmp，换证据时加 `--record`。

## T24 · 赛道验证

`src/ridge/track.js` 为统一的沿程几何与障碍表。`server/downhill.js` 计算固定步长和完赛结果，不信任客户端给出的进度或成绩。`src/ridge/scene.js` 与 `scenery.js` 绘制雪场，分屏用同一画布的两个视口。改动跳台位置时同步核对横木净空、外侧绕行和镜头引导。

单测运行 `node --test tests/ridge.test.js`。执行 `node scripts/build.cjs --t24` 后，`node tests/ridge-browser.js --t24` 检查双窗竞速，分别加 `--split`、`--single` 或 `--pair` 可测分屏、单人和双人合滑。`node tests/frost-browser.js --t24` 回放五门和冰舞，`node tests/device-trip.js --t24` 回放后半程主线。默认在 tmp 中保存，需更新证据时加 `--record`。

单独排查长帧用 `node tests/ridge-browser.js --t24 --timing`，跳过截图，按座位记录滑行期间的帧回调间隔。分屏录制另用 `--split --film`，重录要同步回放页中的成绩和路线里程。两个入口启动后用 `node tests/frost-release.js --t24` 核对本机页面、录像与可点路线。

## T23 · 规则和双端复测

场地与动作时间由 `src/frost/course.js` 共享。改星环或旗门时核对实例池、运动边界、计分和两种相机取景。手势、按键和同屏副座不上传分数。先运行 `node --test tests/frost.test.js`，再构建 `node scripts/build.cjs --t23`。独立双端用 `node tests/frost-browser.js --t23 --record --film`，同屏与单人用 `node tests/frost-local.js --t23 --record`，主线用 `node tests/device-trip.js --t23 --record`。不带 --record 时保存到 tmp 下。跟着标记自动操作用于验证规则可达和两席一致，仍需真人评估难度。

## T22 · 绘制调度与复测

调整分批参数时同时记录先入座一方的最长帧间隔和后来一方的首帧时间。保留实际的渲染倍率、抗锯齿、间接光、阴影和画质偏好。采集时不要与其他 GPU 压力测试并行。预绘副本和材质加载不能接管真实输入、推进时间或变更签票状态。相同位置的游戏画面与独立布光的人物检查图分开标识。

## T21 · 资源预热与取样规范

场景更新由 `solstice` 选择。预绘制必须使用原数据和共享材质，退出时恢复场景，不触发房间事件。保留旧构建作为对照。地点跳转用同一分辨率、顺序和画质分别采首轮与重复进入。双座路线分开记录另一座载入、钟楼、街景、检票、夜车、揭晓与回访。比较相同计时来源并保留长帧。浏览器模拟触控单列，不能据此断言真机表现。

## T20 · 场景更新与回归

保留老版本建模入口，新增环境通过 `noel` 选择。共用实例的纹理、颜色和明暗回调须与点灯时序一致。独立修改相机时同步检查两席坐标和原场景视线。新材质先以灯位、矩阵和着色输入做专项，再以真实 WebGL 输出检查两种画质。命令见 [T20 复测](../evidence/T20/README.md)。

## T19 · 街坊骨骼

可见动作以角色标识、房间时间、互动和路径状态为输入。避免拿窗口自己的帧数、屏幕方向或镜头距离决定动作。近看与手势识别分离。做新角色时检查服装接缝、道具接触、动物口部与球心，给同一时间点补正常步进和迟入两组断言。造型册使用正式游戏模型和独立灯光，联机证据单独保存。

## T18 · 可动的卡通造型

构建开关为 `__TOGETHER__`。src/pair 下 toy 系列文件只处理造型和表情，pose 计算手腕、肩、髋与足部目标，friends 在现有骨骼上应用。path 共享动作时序，path-fit 在房间端求双人站位。session 接收房间记录并驱动本地镜头，menu、spark、foley 各自处理操作、特效和声音。运动状态按座位索引，镜头与音量保留本地设置。

## T17 · 互动规则与显示分离

构建开关为 `__PLAY__`，在 T16 的街坊时钟上工作。src/play 中 planSnow、planFetch、planChat 只在服务裁决时改动记录。applySnow、applyFetch、applyChat 按指定时刻重建，render 和 mittens 处理显示。球的位置与挥手时刻不靠本端随机数、浏览器日期或帧数累计。聊天文本只在 chat-lines.js 内选取。

构建执行 `node scripts/build.cjs --t17`，全量测试执行 `node --test tests/*.test.*`。用 `node tests/play-pair.js --t17` 复测双端，使用 `node tests/play-entry.js --t17` 复测实际入口。带 `--record` 的归档命令会写入本版证据目录。

## T16 · 可按时刻重建的动作

在 src/life 中分离动作时序、角色造型和渲染。streetAt、kidsAt、pupsAt 接收秒数。相同输入在不同渲染帧率或回看顺序下要能得出相同结果。新增动作避免累计本地帧数、使用系统日期或在两席分别随机选台词。房间只记录可重建的访客目标和起止时间。画质和减少动态只调整表现。

构建用 `node scripts/build.cjs --t16`。先核对 `node --test tests/*.test.*`，再用 `node tests/life-pair.js --t16` 检查两个浏览器。需要归档时追加 `--record`，避免覆盖旧版证据。

## T15 · 圣诞环境与镇民

通过构建常量 `__ADVENT__` 区分本版。旧入口保留原构建和数据。src/advent 中的雪晶、天空、地表、松枝装饰、人物与动物按世界坐标生成。近远景共用材质和原批次的实例索引，遮挡沿用原来的逐实例透明度。不要把插值的视角、招呼和爪印写进房间，静音与减少动态沿用每端设置。

- `node scripts/build.cjs --t15` 只生成本版。普通站用 `node server/launch.js --t15 --no-open`，临时票用 `node scripts/try-t15.js --no-open`。不要给临时站传存档目录。两者都只监听本机。
- `node --test tests/advent.test.js` 检查冰晶、居民路线与姿势。Edge 专项依次执行 `node tests/advent-scenes.js --t15`、`node tests/advent-walk.js --t15`、`node tests/advent-residents.js --t15`、`node tests/advent-window.js`。入口命令可加 `--live` 只读核对已开启的两个首页。实际入座使用隔离房间。
- 街坊相册测试可用 `--visits-only` 检查 17 次点击，或用 `--album-only` 单独拍四处特写。`node tests/advent-boarding.js` 检查加载状态、雪晶画布与减少动态。`node tests/advent-pearl.js --t15` 在回铃架后检查第一席点化雪晶、两席首秒帧间隔和六音保留。`node tests/advent-film.js --t15` 录四段横屏和一段竖屏原声短片。加 `--stroll` 单独录制从站前街到星光树的夜间步行。绘制量用 `node tests/advent-draw.js --t15`。灯光、冷启、触屏、长流程沿用 tests/device 系列，加 `--t15` 选择本版。绘制量与灯光的 `--t15 --baseline` 使用保留的 T13 页面。
- 以上浏览器检查默认写 tmp/t15。只有加 `--record` 才更新 evidence/T15。核对已归档的短片、对比图和离线画册用 `node tests/advent-media.js`。`node tests/advent-pocket.js --record` 从已录的竖屏游戏画布输出 MP4，加 `--stroll` 则从夜游原片输出横屏 MP4 和原生封面。两段均回读检查帧时间和声轨。应先录制游戏与两份 MP4，再核对画册。`node tests/advent-review.js` 按 T13 和 T15 的页面哈希、相机和采样设置复查。替换产物后须重新录制并核对哈希，避免把不同构建的取样混在一起。

## T13 · 显示与采样

src/device 管理显示预算、设置、性能记录和问候镜头。渲染预算仅改变像素、几何和采样，世界坐标与 CSS 命中尺寸保持不变。主画布精简上限 90 万像素，触屏标准 165 万，桌面标准 829.44 万，离屏通道单独计。列车以行车阶段号区分林间段。试摆取消的触控补偿只绑定独立的取消按钮，按临时预览密钥检查，禁止套用到正式提交或批准。

每个场景和档位只存固定直方图，0.1 ms 一格，超过 200 ms 的分位显示 >200，最大值和超过 100 ms 次数另记。保留最近 24 次窗口或画质变化，后台时间不计。WeakSet 只识别已提交过的场景根，累计数不等同于仍存活的场景。外部测试另取逐帧时间、显式回收后内存及事件监听器。

当前灰盒用 JavaScript ES 模块与 Three.js。下文面向后续多人开发的规范以 TypeScript 为例，保留状态边界、单位、数据契约、回归用例和变更记录。

## 当前原型如何复现

在项目根目录执行。T01～T03 离线成品可独立打开。T04～T13 及 T15 需保留项目、依赖和本机房间服务。开发环境用 Node.js 24、npm 和锁文件。运行浏览器测试需本机 Edge，文档工具还需 marked。命令按需执行。

| 命令 | 用途与产物 |
| --- | --- |
| `node scripts/build.cjs --t12` | 将集市、可可亭与乐台接到原双人流程，构建 output/雪松镇-T12.html |
| `node server/launch.js --t12 --no-open` | 使用 4182 与 data/t12.sqlite，开发时 npm run t12 先构建再启动 |
| `node scripts/try-t12.js --no-open` | 4192 只开临时内存房，测试房脚本完成六音和两处双签选址 |
| `node tests/fair-window.js --live --record` | 核对两个本机站点，另开隔离站验证试玩首页、两席分工和直接打开文件的提示。去掉 --live 时只测隔离站 |
| `node --test tests/fair.test.js` | 三印顺序、奖励隔离、双座恢复、移位与夜车取景、点灯镜头光源 |
| `node tests/fair-browser.js --record` | 两个本机 Edge 从普通票出发，全程静音走乐台路线。加 --classic 复走姜饼店。--quick 只到三印，复跑时不要与 --record 混用 |
| `node tests/fair-extra.js --record` | 隔离库模拟选址后入镇，检查配杯、换手、炉边合影与横竖屏。浏览器走查不带 --record 写 tmp |
| `node tests/fair-media.js` | 在两条普通票、支线和入口录制完成后，从实际采样生成回放跳转时间。离线检查四段 WebM、声道、截图、链接及横竖屏布局 |
| `node scripts/build.cjs --t11` | 将 src/keepsake 和前置各段构建为 output/雪松镇-T11.html，保留旧入口 |
| `node server/launch.js --t11 --no-open` | 本机 4181，版本 8，data/t11.sqlite。开发用 npm run t11 先构建再启动 |
| `node scripts/try-t11.js --no-open` | 本机 4191，临时双人样本。需保留测试房脚本。停服清空 |
| `node --test tests/keepsake.test.js` | 九项专项，涵盖保存故障、回执丢失、双人提议、活镇继承和隔离 |
| `node tests/reveal-browser.js --t11 --record` | 双浏览器普通票走到封存，录入车窗照导出和沿途截图 |
| `node tests/keepsake-browser.js --record` | 临时库拒写、重试、命名、回听实录、四张明信片、四种尺寸、单人续建与重开。两项浏览器走查去掉 --record 时只写 tmp |
| `node tests/keepsake-media.js` | 对照两次走查的构建摘要，读取录像六音、嵌灯与跳播，写入回放时间点和解码记录 |
| `node tests/keepsake-window.js --live --record` | 检查两个本机首页和直接打开 HTML 的提示。在隔离的临时站打开同浏览器两座。去掉 --live 可只查临时站 |
| `node scripts/build.cjs --t10` | 将 src/reveal 与既有双人游戏构建为 output/雪松镇-T10.html，保留旧成品 |
| `node server/launch.js --t10 --no-open` | 在本机 4180 启动，使用版本 7 和 data/t10.sqlite。npm run t10 先构建再启动。双击启动脚本另打开浏览器 |
| `node --test tests/reveal.test.js` | 可控时钟复测触发、五段断开、重开和回执、写入失败、音序与机位 |
| `node tests/reveal-browser.js --record` | 两个独立 Edge 从普通车票到题名。乙先手，甲接三个同音，乙静音 |
| `node tests/reveal-browser.js --fault --record` | 用规则走完前置段的西花园测试票，甲精简、乙减少动态，小橘代触，停服重开 |
| `node tests/reveal-media.js` | 核对两组录像与当前构建，测量六颗嵌灯、解码音轨、比较时标并检查离线回放。浏览器测试去掉 --record 时只在 tmp 走查 |
| `node scripts/build.cjs --t09` | 从 src/ride 连接钟楼、回忆、筹备、建造和双人车票，生成 output/雪松镇-T09.html |
| `node server/launch.js --t09 --no-open` | 启动本机 4179，使用独立的 data/t09.sqlite。开发用 npm run t09 先构建。双击「启动雪松镇-T09.cmd」另开浏览器 |
| `node --test tests/ride.test.js` | 检查 80 秒行车、票据和隐私、布置变化、遮挡、选景、零余额、恢复和失败重试 |
| `node tests/ride-browser.js --record` | 从普通票、三印和两份寄件走到双人环镇。拍长椅和冰湖，检票后拆一封，鸣笛并拍下猫爪烟花。去掉 --record 时只试走，写 tmp/t09 |
| `node tests/ride-browser.js --fault --record` | 西花园、无偏好、星形烟花，检票后单座离线，行车中重启隔离服务。两座分别用标准与精简画质。与东商街分开录制 |
| `node tests/ride-browser.js --window --record` | 同一浏览器的邀请双窗。开业后搬店、同选一张赠照、横竖屏和回站开木箱 |
| `node tests/ride-media.js` | 从本机构建和双端实录核对摘要、解码、汽笛、遮挡和时间曲线，生成回放索引并离线检查 |
| `node scripts/build.cjs --t08` | 从 src/eve、回忆、筹备、建造与合奏生成 output/雪松镇-T08.html，保留旧入口 |
| `node server/launch.js --t08 --no-open` | 只开本机 4178。双击「启动雪松镇-T08.cmd」会同时打开浏览器。开发时用 npm run t08 先构建 |
| `node --test tests/eve.test.js tests/memories.test.js` | 用共用测试房、可控时钟和内存 SQLite 复核四段断线、收发隔离、保存失败与恢复 |
| `node tests/eve-browser.js --record` | 本机两套独立 Edge，普通车票走三印、双绳、灯光与夜游。采集两套 Web Audio 和 WebGL 画布、截图、灯点及握绳采样。默认不带 --record 只做流程走查 |
| `node tests/eve-browser.js --fault --record` | 同构建另走西花园和松枝，模拟单绳离线、同库重启和静音续看。默认写 tmp/t08，加 --record 写 evidence/T08 |
| `node tests/eve-browser.js --window --record` | 用同一浏览器的邀请按钮打开第二窗口，跳过寄信走到夜游，记录座位与钟声 |
| `node tests/eve-media.js` | 离线回读上述三组结果，检查两路实录、原声、灯光次序和回放页布局 |
| `npm ci --ignore-scripts` | 根据 package-lock.json 安装依赖。Three.js 为运行时库，Babylon.js 只参与比选 |
| `node scripts/build.cjs` | 从 src/visit 和共享模型生成 output/雪松镇-T02.html，保留 Three.js 许可。原 T01 录像对应文件不动 |
| `node scripts/build.cjs --t01` | 用当前源码复建步测入口至 tmp/雪松镇-T01.html。共享模块接口已有调整，字节摘要可与存档版不同 |
| `node scripts/build.cjs --t03` | 构建 src/corner 到 output/雪松镇-T03-精细版.html，保留 T01、T02、T03 首轮和光影版归档 |
| `node scripts/build.cjs --t04` | 将 src/duet 与共享站台打包为 output/雪松镇-T04.html，保留旧版。重建后需重启车站以加载新文件 |
| `node server/launch.js --no-open` | 使用当前 T04 构建和 Node.js 24、ws、内置 SQLite 在本机 4174 端口开站。Windows 双击启动脚本会打开浏览器。`npm run t04` 会先重建 |
| `node --test tests/duet.test.js` | 检查合奏规则、同拍、重连、写入失败、两端座位和握绳路线 |
| `node tests/duet-browser.js` | 两个独立 Edge 走常规路线。加 --fault 走延迟、重启和触控路线。默认写 tmp/T04，加 --record 更新 evidence/T04，常规路线同时录两端视频。两条路线分开运行 |
| `node tests/duet-media.js` | 校验两份取证和影片摘要、离线双路播放与试听、同浏览器双窗回访，在内存中复建 T03 验证单人试铃。更新 evidence/T04 的回看检查 |
| `node scripts/build.cjs --t05` | 从 src/yard 与既有站台构建 output/雪松镇-T05.html，重建后重启 4175 服务。保留 T04 |
| `node server/launch.js --t05 --no-open` | 使用当前建造版本开站。Windows 可双击 output 下的启动雪松镇-T05.cmd。开发时可用 npm run t05 构建后启动 |
| `node --test tests/yard.test.js` | 地块、占用、双签、保存、搬迁继承和撤回 |
| `node tests/yard-browser.js` | 默认跑试建和故障恢复，加 --concert 从普通车票合奏到建店。默认写 tmp/yard，分别加 --record 采集到 evidence/T05。两次用同一版本依次运行 |
| `node tests/yard-media.js` | 复查构建和实录摘要、本机双窗和离线回放。更新 evidence/T05/media.json |
| `node scripts/build.cjs --t06` | 将 src/festival、共建和站台构建为 output/雪松镇-T06.html，保留旧版 |
| `node server/launch.js --t06 --no-open` | 仅在 127.0.0.1 的 4176 端口启动当前构建。双击「启动雪松镇-T06.cmd」还会唤起浏览器。开发时可用 npm run t06 先构建 |
| `node --test tests/festival.test.js` | 以可控时钟、内存 SQLite 核对六种顺序、重玩、用卡并发、搬店、重连与保存失败，每个顺序输出逐步记录 |
| `node tests/festival-browser.js` | 两个独立 Edge、临时本机端口和 tmp 下的测试库。含选址、三项挑战、余额 0→1→0→1→0、补玩、模拟断网、重开服务及同库比对。加 --record 录制三组双路无声影片 |
| `node tests/festival-window.js` | 同浏览器另开一窗，实等 45 秒、吸附、挑眼睛，在用卡提议中关闭并找回乙座。两项浏览器测试默认写 tmp/festival，加 --record 写 evidence/T06 |
| `node tests/festival-media.js` | 两套实测完成后核对 T06 页面与影片摘要，检查离线回放、跳转时间和图片，写 evidence/T06/media.json |
| `node scripts/build.cjs --t07` | 合并 src/memories、筹备、木箱和车站，生成 output/雪松镇-T07.html。保留旧入口 |
| `node server/launch.js --t07 --no-open` | Windows 默认双击「启动雪松镇-T07.cmd」亦可。开发时用 npm run t07 构建后在本机 4177 启动 |
| `node --test tests/memories.test.js` | 内存 SQLite 核对事件、轨迹、合影失效、旧照、线索、保密和失败重试 |
| `node tests/memories-browser.js` | 双独立 Edge 走三印、五张相片、寄信、重开，测试库离线调用服务端方法推进夜晚及车座。加 --record 在 evidence/T07 留存两端无声实录及截图 |
| `node tests/memories-window.js` | 同浏览器另开一窗，全程不主动拍照或写信，三印走灯串、送鞋、开业。默认写 tmp/t07，加 --record 写 evidence/T07 |
| `node tests/memories-media.js` | 读取 evidence/T07 下的正式记录，校验构建、照片与成对录像，在三种窗口下检查离线回看、跳转、半速播放与暂停，写回 media.json |
| `node tests/rig-motion.cjs` | 按实际骨骼变换测量连续走、跑、转、冰上和双板姿态，复查蒙皮后肘膝衣料截面、板底、猫的肉垫和掌心与绳结的间隔。工坊按 25 个时点分别测手套与烤盘边、铜模的距离 |
| `node tests/step-sequence.cjs` | 以固定步长驱动离线网页做动作逐帧对照，--before 指定光影版，--record 留存样本，不用于计时 |
| `node --test tests/corner.test.js` | 检查站位、40 条试奏步进、取消重试和摆动中的手臂可达范围 |
| `node tests/corner-assets.cjs` | 用实际模块独立建模，测静姿尺寸、几何与材质槽。按帧开销另查成本记录 |
| `node tests/corner-views.cjs` | 离线 Edge 复测 controls 和 views，也可在末尾指定其一。检查截图、同机位参数、道路样区、触屏模拟与下载尺寸 |
| `node tests/corner-play.cjs` | MediaRecorder 连续录制实际画布与 Web Audio 输出，检查接触换镜、取消与同音重奏 |
| `node tests/corner-photo.cjs --record` | 通过游戏 P 键取 17 张 2560 × 1440 的 PNG，校验视角、试光开关、尺寸、文件摘要与雪面周期横纹 |
| `node tests/corner-photo.cjs --record --uhd` | 用 3840 × 2160 窗口单独拍摄 7 个设定机位和 4 张人物、猫与双板特写。保留较小尺寸原图 |
| `node tests/journey.cjs --record` | 在 60 Hz 固定游戏时间按键、控制镜头，WebCodecs 编码未叠加 UI 的 1920×1080 画布。movie.cjs 封装无声 MP4，回读九段各五个时点。实时帧间隔另测 |
| `node tests/stride.cjs --record` | 在离线页面中载入光影版和精细版，相同帧发送相同按键，将两版游戏画布的相同范围并排输出。检查每次输入后渲染的帧数、四段的位移和各时间点的两侧画面 |
| `node tests/film-decode.cjs --record` | 解码并排步态影片的每一帧。再带 --journey 参数执行一次，检查九段演示。按各自的画面区域核对尺寸、时间戳、亮度变化及空白帧 |
| `node tests/corner-compare.cjs --record` | 在 photos.html 和两种尺寸原图就位后核对 7 组设定图与实拍的对应关系、并排、按住看稿和翻页，复核 11 张原生 4K 的链接、摘要、尺寸与解码 |
| `node tests/corner-media.cjs --record` | 在同版 views、actions 与对照页就位后，补录制段时长元数据，验证视频、四个音高、339 张图片和三种窗口 |
| `node tests/winter-cost.cjs --record` | 单独在 1920 × 1080 下连续试铃、走跑、逗猫、滑冰、滑雪、切换松林与室内等，按画面和切换阶段分别统计间隔。带 --uhd 在 3840 × 2160 重走一次，分别留档 |
| `node tests/rig-gallery.cjs --record` | 归档完成后验证各组摘要、动作章节、慢放和逐张对照。精细版证据在 evidence/T03-rig，未加 --record 时各项临时数据写在 tmp/rig |
| `node tests/corner-cost.cjs --record` | 依次运行 cold、standard、economy，三次独立进程与两轮各至少 60 秒，每轮三次往返。可指定分项。关掉录制和其他图形测试再测 |
| `node tests/corner-memory.cjs`、`node tests/corner-onset.cjs` | 分别复测预热后强制回收的资源计数与同一进程 6 页的首次、重复触发间隔 |
| `node --test tests/visit.test.js` | 检查独立机位、门洞与碰撞、极限仰角、全镇边界和恢复 |
| `node tests/visit.cjs` | 离线 Edge 复测三机位、桌面键鼠、模拟触控及本机双窗口，写 tmp/t02-quick。可追加 shots、desktop、landscape、portrait、pair 或 extra 分项。extra 复查横转竖与本机 PNG |
| `node tests/visit.cjs --record` | 在同一构建上将视图、实录和 JSON 写入 evidence/T02。复用 tests/walk.cjs 的累计时长编码功能，录制时不要切换成品版本 |
| `node tests/visit-media.cjs` | 校验 T02 成品摘要与 6 段视频、抽帧解码，并在三种窗口复查对照页，写 playback.json 和 gallery.png |
| `node --test tests/world.test.js` | 回归米制图坐标、步进、净宽、遮挡物占地与跨轨边界 |
| `node tests/compare.cjs` | 复跑两套小街样本，会更新 evidence/T01 下的比选记录及图片 |
| `node tests/dimensions.cjs` | 用实际建模模块重建场景，按放置后的顶点及轨段矩阵复核尺寸，写入 dimensions.json |
| `node tests/scene.cjs` | 在离线 Edge 中读三维边界、发射视线、检查键鼠与窄屏并保存截图 |
| `node tests/walk.cjs` | 用页面 4 倍速控件快速复走，结果在 tmp/t01-quick。可在末尾指定 entry、loop、lake、forest、rail |
| `node tests/walk.cjs --record` | 在 1 倍速下录制浏览器窗口，输出同名 WebM 和 JSON 至 evidence/T01。需要 Playwright 的 ffmpeg 组件，可用 `node node_modules/playwright-core/cli.js install ffmpeg` 配置。录制过程保持构建文件不变 |
| `node tests/videos.cjs` | 比对成品摘要、浏览器独立计时、视频时长和解码结果。抽查每段开头、中段和末尾画面，输出 playback.json |

录制脚本在 Edge 中采集页面帧，按累计采集时长输出 25 FPS。Windows 默认查找 Playwright 1.55.0 对应的 ffmpeg-1011。也可用 FFMPEG_PATH 指向已安装的可执行文件。不同设备产生的耗时、首尾余量和采样帧数会有差异。录制前后检查成品摘要，变更版本后重跑相关用例。

T03 浏览器命令由 `tests/corner-env.cjs` 管理离线环境与构建摘要。默认写 tmp/rig，成本用例缩短停留。加 `--record` 写 evidence/T03-rig 并重录相应证据。旧版画面对照依赖相邻 T03 和 T03-light 的原图，原机位断言仍参照 T02。单独录制动作，避免同时跑截图或性能任务影响过肩切换采样。

## 建议的代码归属

| 位置草案 | 负责 | 例子 |
| --- | --- | --- |
| apps/client | 浏览器启动、输入、镜头、UI、绘制和声音 | 相机切换只能改变本机呈现 |
| apps/server | 房间命令、存储、事件分发和恢复 | 同一轮挑战只结算一次 |
| packages/rules | 可重复测试的游戏规则 | 三印、占地、PASS 收支、组合触发 |
| packages/protocol | 指令、事件、快照结构及版本 | 公开状态与每个座位可见内容分型 |
| content | 区域、地块、挑战、道具、色板、镜头与节拍配置 | 新增摊位先加配置与校验 |
| assets / tests | 原始素材索引、可分发资源、单元与双端测试 | 记录授权、成本、复现输入 |
| docs / scripts | 需求、图示、证据和维护脚本 | 保持设计变更可查 |

目录为候选，当前实际工作区以本地文件为准。避免提前创建大量空模块。

## 可执行约定

1. 统一 UTF-8。采用项目格式化工具和静态检查。若选择 TypeScript，启用严格检查，外部输入先校验再进入规则，未知类型明确缩小范围。避免以宽泛类型绕过分支。
2. 类型与组件用 PascalCase，函数和变量用 camelCase，布尔量表达明确状态，例如 isReady。稳定配置 ID 用小写短横线。显示名可本地化，不能用中文文案判断是否完成。
3. 长度用米，时间默认毫秒，角度进入计算使用弧度。变量如 radiusM、durationMs、yawRad、viewFovDeg 带单位。相机视场注明水平或垂直，像素区分 CSS 与渲染分辨率。
4. 每项变化只有一个负责结算的位置。业务规则接收当前状态与输入，产生结果或明确原因。网络层只转换数据。表现层消费结果，不能因动画回调、双击或重新连接多发卡。
5. 玩家移动按逻辑时间推进。规则需要随机性时传入种子或保存结果。不得使用每帧固定步长来决定得分和时长。摄像机插值不参与地块判定。
6. 公共状态采用显式字段列表。默认不导出信件、邀请信息和私人相册。报错包含任务、阶段和可复现参数，避免持久记录玩家正文。为错误提供恢复动作，禁止静默吞掉存档失败。
7. 进入场景时登记输入、音效、计时器和绘制资源的归属。离场解除本场监听，共享材质按使用者释放。热点路径避免逐帧创建大量临时物件。优化前后留同场景记录。
8. 数据表、协议和首夜快照分别带版本。结构变更补兼容读法和旧存档测试。迁移先校验再写新版本，保留旧数据到验证通过。客户端和房间版本不兼容要给出可理解提示。
9. 文案集中管理。注释解释单位、边界、失败原因或非直觉取舍。删除过时分支前先查使用方，避免混入与当前任务无关的重构。

## 资产交付约定

资源 ID 示例为 station-bell-01、plaza-spruce-main。模型标注米制包围盒、轴向、轴心、交互点、材质槽、碰撞及近中远表现。声音记录触发时机、是否循环、淡入淡出与音量组。源文件、运行时导出物和概念图分开。记录产出人、版本、来源或许可及实际尺寸。禁止将概念图烘成固定关卡或预制全镇结局。

## 一个新交互的最小改动

以「灯串能挂雪人」为例，先登记物件挂点、允许状态和动画对接点，再让规则验证距离、挂点顺序与撤销，房间只保存确定的锚点，客户端重建下垂灯线。至少覆盖同点并发、撤销、掉线恢复和夜车重看。补受影响的玩法、镜头、验收及进度行。若只改灯泡亮度，无需改动存档格式。

## 交付检查

- 运行项目已具备的格式、静态、规则及受影响的双端测试。未设置或无法执行的项目明确记为未测，写原因。
- 每个缺陷留复现条件和回归例。画面更改要有同坐标前后图，动作要有连续视频，性能要有设备和帧时间，联网要有两个独立端的结果。
- 列明变动的内容 ID、协议或存档影响、产物位置和限制。使用 [维护流程](WORKFLOW.md) 同步文档，真实验收前不标通过。


## T31 · 资源与检查入口

src/story 下将纯规则、引路、绘制、过场、烟花粒子和交互分开。测试复用同一套判定。模型变化时先运行 node scripts/story-models.cjs，用本机 Edge 将现有模型烘焙到 assets/story31。再运行 node scripts/build.cjs --t26 与 node server/launch.js --t31 --check。保持原单页构建入口与旧存档独立。资源检查见[本轮记录](../evidence/T31/README.md)。

## T32 · 镇上亲手筹备

街景筹备入口在 src/story/work.js，统一处理输入、邀约、镜头及退出。具体工具模型和姿势由 counter、toboggan、treelights 分别提供。街景与服务端共同使用 street-rules 的坐标和距离函数。scene、演员和镜头沿用小镇实例，切换项目隐藏并复用已创建的模型。手动步行与点按寻路共用碰撞检测，客户端不能直接盖印。

## T33 · 烘焙、雪道与动作音色

街景音效统一由 corner/sound 的总线和 story/foley 管理。短声按状态差分或本地交互触发，滑行声使用持续滤波，停车、静音、暂停、切后台时释放。绘制与房间模拟共享 street-rules 中的木箱位置、碰撞尺度和糖霜时机函数。仅在显式请求检查时遍历演员网格核对桌沿。

## T34 · 背景音乐

由 corner/christmas.js 管理播放位置、音量与自动让位，corner/sound.js 负责总音量和上下文。duet/main.js 传入当前座位收到的场景状态。避免在渲染帧内新建播放器或频繁叠加音量曲线。


## T35 · 双人雪橇连续长坡

共乘使用 src/story/descent.js 的路程、门位、横向轨迹与碰撞尺度。计时单位为毫秒，速度为米每秒，m 按林间中心线累计。显示、测试和服务沿用同一组障碍参数。场景内将滑雪专用道具单独分组，退出共乘归还角色和场景，按键切换由控制席和主动操作决定。

## T36 · 动作回归

执行 `node --test tests/traveller-motion.test.js` 验证速度、踩地、骨骼、围巾与同伴移动。`node tests/rig-motion.cjs` 另打包当前源码检查原精细版骨架。`node scripts/build.cjs --t26` 后用 `node tests/pair-play.js --t26 --t22` 核验双席，前一参数选择当前构建，后一参数兼容旧测试入口。默认写 tmp。用 `node server/launch.js --t31 --check` 和 `node --test tests/*.test.*` 复查本机启动与全量回归。

## T37 · 独立上冰（旧版，已由 T38 替代）

运行 `node scripts/build.cjs --t26` 和 `node --test tests/lake.test.js`。`node tests/lake-browser.js` 通过真实页面键盘事件验证单人完整三局，附加 `--pair` 改验本机双窗和普通旅程。默认使用临时内存库，结果在 tmp/t37。附加 `--record` 写入 evidence/T37。

## T38 · 冰湖回归

使用 node scripts/build.cjs --t26 构建当前主线。node --test tests/lake.test.js 检查空座与两席规则，node tests/lake-browser.js 走完整单人流程，附加 --pair 走本机双席，--record 将记录写入 evidence/T38。双人七站用 node tests/rink-browser.js --t26 --pair，画质切换用 node tests/winter-quality.js --t26。测试通过走到柜台进入，不自动开启第二座。

## T39 · 最终版回归

用 `node scripts/build.cjs --t26` 构建共享页面，执行 `node --test tests/*.test.*`。不要把三角形数量写成顶点数除以三，有索引的网格用索引长度除以三。检查姿态和蒙皮还需运行 `node tests/rig-motion.cjs`。不可改动共用属性进行单个区域的遮挡。

使用 `node tests/final-trip.js` 从新票双席走到首夜回访，`node tests/final-photo.js` 在临时房间模拟第一次取照失败。性能测量独立串行运行，基线在旧版构建时执行 `node tests/final-cost.js --before`，当前构建执行 `node tests/final-cost.js`。使用 `node tests/final-draw.js` 统计三个机位的绘制量，可追加本地保存的旧版 HTML 路径做同机比较。数据在 tmp/t39，正式车票不参与测试。成片和截图只从人工核过的临时样本选取。

## T41 · 现场互动复测

当前主线仍用 node scripts/build.cjs --t26 构建。node --test tests/fair-street.test.js 运行专项。node tests/fair-street-browser.js 开本机内存服，Edge 两席查场景、触屏点选、动作与结算。默认写 tmp/t41，--record 写 evidence/T41，--film 在 tmp/t41/film 另存甲座实录帧与时间。node scripts/try-t41.js 启动本机 4241 临时双席，不访问正式数据库。

T41 本机独立主线用 node server/launch.js --t41，4242 使用 data/t41.sqlite。未启动时加 --check 只用内存库比对构建。4216 与 4231 当前进程保持原版本。

## T42 · 共用判定的边界

个人与房间逻辑共用的规则放在 src/fair 内，时间、随机数和操作由调用方传入。个人界面不向共享账本发放奖励。浏览器回归用 corner('fair') 读取当前个人局的副本，所有操作仍经真实的按钮、触点或按键。
