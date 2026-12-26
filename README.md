# PharmaLens 试用版

直接用浏览器打开 index.html 可读内置题录快照。推荐在本目录运行 python -m http.server 8000 --bind 127.0.0.1 后访问 http://127.0.0.1:8000/ 。使用 Python 3.11 或更新版本。在线模式读取 data/pubmed.json，单文件预览只含制作时的快照。浏览器限制本地文件存储时收藏可能不可用。

运行 python -m unittest discover -s tests 测试采集保护逻辑。运行 python scripts/pubmed.py 手动更新。当前仅覆盖 PubMed 查询返回的候选记录，未对研究类型逐篇复核。

## 交给 Codex 继续

请读取本目录 AGENTS.md、PLAN.md 与现有代码。先补齐政策与行业真实来源，继续逐项完成开发，测试后更新清单。公开发布前先确认账号、仓库、公开范围和费用条件。

## 授权后部署

检查公开内容，确保没有私人数据。在 GitHub 新建空的公开仓库，将本目录内容连同隐藏的 .github 文件夹放在 main 分支根目录。用 GitHub Desktop 提交并推送。在仓库 Settings → Pages 的 Source 选择 GitHub Actions。打开 Actions → Update PharmaLens → Run workflow。确认脚本可以写回 main、部署成功并打开部署结果中的地址。对照最新快照时间和 PubMed 链接。次日北京时间 07:30 后复核运行记录。若任务停用，在 Actions 里重新启用。遇到权限失败检查仓库工作流权限和分支保护，无需购买服务。当前仅配置文献更新，未实际部署。
