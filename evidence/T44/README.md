# 雪松镇 · 首次公网部署

2026-12-24　[在线车站](https://cedar-town-production.up.railway.app/) · [健康检查](https://cedar-town-production.up.railway.app/healthz) · [Railway 控制台](https://railway.com/project/b5ab3368-e4d4-4c17-a930-a0d8eeffa39b)

项目和服务名都是 cedar-town，环境为 production，新加坡单实例。控制台显示 Online。T43 的 4245 本机站及本机存档原样保留。线上为新镇，在原网址、原浏览器回访。外发首页即可，带 #invite= 的第二座链接只私发给同伴。

## 复核结果

| 检查范围 | 实际结果 |
| --- | --- |
| 发布文件 | [白名单与摘要](manifest.txt)共 7 个文件。含独立页面、程序、启动文件、封面、配乐、许可及 Dockerfile，无本机存档和游戏录像 |
| 本地 | [357 项自动测试](tests.txt)通过。[独立包测试](local.json)覆盖同房、六音、满座与关服后回访 |
| 浏览器界面 | 在 ChatGPT 浏览器实开公网首页，三个入口可见。另用本机回环服务运行同一包，两个独立 Edge 上下文验证复制邀请、好友加入、读到树和回程票。[过程](browser.json) · [窄屏首页](station-390.jpg) · [邀请](invite.jpg) · [受邀方](friend-390.jpg) |
| 公网 | [远程检查](public.json)使用从同一台电脑发出的不同 WSS 连接。首页摘要与包一致，健康检查 200，封面 200，音乐分段 206。拒绝错误来源。两席同步落树，第三人不能顶替。主线两席通过猫代奏完成六个音 |
| 存档 | 首次部署 bf4deaaa-f3be-4ea0-8371-6880971b2a39 成功。退出两座，再部署 ebaf99c2-bf44-4516-ab8d-5798e69d9cad 成功。原容器移除后，使用原票从新容器回读同一棵树的完整物件数据。无人为复制数据库 |

## 运维注意

工作区当前为 Trial，首次上线时界面显示剩余 24 天或 4.52 美元，以先耗尽者为准。同工作区现有网站共享额度。未订购升级、付费备份或自定义域名。请在 [Usage](https://railway.com/workspace/usage) 查看实时用量。试用结束前应安排续用和数据备份。

存储为 cedar-town-volume，挂在 /data，当前容量 500 MB。进程读写 /data/t43.sqlite。挂卷重部署会有短暂中断。勿删除卷或随意更换域名。昵称和信件等游戏数据由服务端保存，回程票在浏览器。未实测跨地区物理网络、真实手机、真人操作、并发和长期成本，未做独立备份恢复演练。公开推广前还需核对素材授权及数据保留、删除与找回安排。

## 下一次更新

在项目根目录运行以下本地命令。打包脚本拒绝专用目录中的额外文件。更新前另外核对云端备份、实际服务和在线玩家，避免在游玩中断开连接。

```powershell
node scripts/railway.cjs
node scripts/railway.cjs --check
node tests/railway-check.mjs
node tests/railway-browser.mjs
```

在 output/railway-app 内运行 `railway.cmd status`，核对项目与服务均为 cedar-town，环境为 production。仅在决定再次上线时在此目录运行 `railway.cmd up . --path-as-root --service cedar-town --environment production`。不要从项目根目录上传。公网验收命令 `node tests/railway-check.mjs --live` 会实际创建测试房，`--pause` 选项用于另行安排的重部署回访测试。
