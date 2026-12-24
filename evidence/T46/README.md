# 雪松镇 · GitHub 归档核验

2026-12-24　[项目主页](https://github.com/PIGCAT110/Shengdantown) · [游戏和全部实录对应的提交](https://github.com/PIGCAT110/Shengdantown/commit/f1ddfcc3b3b1fc4b71ab120eb2a55ab2b92b6bed)

初始 GitHub 仓库公开且无引用。首次导入前本地没有 Git 历史。默认分支为 main。下表以 f1ddfcc 为核验基准，此后补充本记录和手册。

| 项目 | 检查与结果 |
| --- | --- |
| 版本与范围 | 本地、GitHub HEAD、main、独立克隆的提交相同。基准提交包含 4,353 个文件，含源码、测试、素材、启动入口、构建、设计稿和实测资料。 |
| 大文件 | 105 个 MP4 和 WebM，共 3,942,784,761 字节。逐一计算本地 SHA-256，校验 Git 指针和 GitHub LFS 返回的对象编号、字节数与下载动作。Git fsck 和 Git LFS fsck 均通过。 |
| 远端取样 | 独立克隆跳过自动下载，单独拉取 [T04 实录](../T04/bells.webm)，SHA-256 为 `5d23b7a55a8717fd21919ef71ca1ad23931827c8ac4eb3a3a08518b6edb37141`，与原件一致。其余视频未逐一重新下载。 |
| 安装与启动 | Windows、Node.js 24.24.0，独立克隆运行 npm ci，通过原版和源码重建版的 `node server/launch.js --t43 --check --no-open`。运行 `node scripts/railway.cjs --check` 核对 7 个部署文件。 |
| 重建差异 | 归档的本机页面为 6,730,464 字节。`node scripts/build.cjs --t26` 重建后为 6,731,523 字节，与去掉线上标记的归档 Railway 客户端逐字节一致。保留原始本机页。 |
| 回归 | 本地和独立克隆分别运行 npm test，均通过 357 项，无失败或跳过。独立克隆的手册校验通过，待核对 0 项。 |

### 范围说明

排除本机数据库、私人设置、依赖安装目录、临时工作目录、系统快捷方式、单独的桌面录屏和运行日志。保留文档校验所用的 logs/docs-baseline.json。仓库不含线上玩家存档。未更改现有部署、费用方案或素材许可。启动和下载说明见[项目首页](../../README.md)。
