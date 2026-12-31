# PharmaLens 3.0 专业深度研习版

用手机打开 [医药研习社](https://jody09474.github.io/PharmaLens/)。不需要下载客户端、登录网站、开通会员或填写银行卡。首次请保持联网，等首页出现课程和资讯。安装到桌面后请再从桌面联网打开一次。

## 放到手机桌面

- iPhone 用 Safari 打开上面的链接。点分享图标，向下找“添加到主屏幕”，可勾选“作为网页 App 打开”，最后点“添加”。如果看不到，点“编辑操作”查找。
- 安卓用 Chrome 打开，点右上角三个点，选择“添加到主屏幕”或“安装应用”，再确认。其他浏览器的名称可能略有不同。
- 在微信等应用内看不到菜单时，复制网址，在系统浏览器打开。请固定使用同一个入口。桌面应用与手机浏览器可能有独立存储。

## 从原版本升级

沿用原网址和原桌面图标。首次联网打开后如未显示新版，关闭所有旧窗口再重新打开。不要卸载或清除网站数据。升级前先导出个人备份。首次载入新版在本机保留旧档副本，迁移成功后可在“我的学习 → 备份与恢复”导出。选题、闪卡与新课答题计入新的个人备份。

[本批进度及测试结果](PLAN.md) 按真实正文计数，目录不计入。初次使用每天分配 10 分钟简报、10 分钟论文、25 分钟课程，老用户保留原设置。课程详情可以切换 22 种提问，自行复制给 ChatGPT。题库支持按阶段练习和错题重练。科研训练可以关联一篇主文献，分项填写并下载研读稿。仅保存个人学习材料，请勿录入患者信息。自动更新只拉取公开资料并按规则关联，不能代替系统检索或课程审校。

从「课程 → 入门到研究」按主线学习。「我的 → 离线下载」可预存课程与习题。公式、实验、科研项目和英文精读均可由主界面进入。备份应另存至设备的文件夹，清除网站数据也会删除本地恢复点。

## 第一天

1. 早晨从“重点速览”选一条政策或行业信息，核对发布日期、执行日和原文。打开详情会计入计划，实际阅读时间由自己掌握。
2. 午间打开“每日研习 → 学术追踪”，默认是按规则初筛的原创候选。查 DOI、作者或 PMID 时可切到“全部”。研究类型由题名与 PubMed 类型推断，需自己核原文。期刊选择只改变当前设备的显示。
3. 晚上从“系统课程”进入已发布长课。未发布选题仅供了解学习顺序。“旧版短课”保留原来 7 阶段 32 节课。实验室有 54 组实验。答对后计入进度，答错进错题本。按简化 SM-2 安排复习，首次答对后隔天复习。
4. 在“我的学习”调整计划分钟数、查看收藏和本地周报。“简报归档”按北京时间查历史。全站搜索覆盖保存的公共条目、文号、论文、课程、术语和选题，不会上传搜索词。
5. 研读提问可切换六种方向，先看文字，再复制到自己选择的对话中。本站不会自动发送内容，也不会将私人笔记放进提示词。AI 辅助整理的教学内容和示例不作为诊疗或支付依据。

## 最重要的个人资料备份

在“我的学习 → 备份与恢复 → 导出个人备份”保存 JSON 文件。换设备、清理浏览器、重装、切换浏览器或改网址前都请先导出。新设备在同一个菜单选“选择文件恢复”，核对收藏和笔记数量再确认。恢复会覆盖本机现有资料，请先备份两边。文件为明文，保存在自己的安全位置，切勿上传至公开仓库。

本站不设账号、不跨设备同步。收藏、笔记、答题、计划和阅读历史存于当前浏览器的 IndexedDB。旧版本同源的 papers 收藏会自动迁移。浏览器可能回收网站数据，尤其是无痕模式或存储空间不足时。GitHub 等托管方仍可能记录普通访问日志。打开外部原文或自行发送提问时适用对应服务的隐私规则。

## 自动更新和费用

运行依赖 GitHub Free 的公开仓库、标准 Linux 运行器和 Pages 默认 HTTPS 域名。电脑关机后云端仍可执行。不使用付费 API、付费域名、大型运行器或 ChatGPT 定时任务。不要开通付费选项。平台免费政策、可用性与源站许可将来可能调整。

| 北京时间 | 云端操作 |
| --- | --- |
| 06:30 | 政策与医保动态 |
| 07:00 | 监管、试验、企业及行业 |
| 07:30 | PubMed |
| 08:00 | 生成早报 |
| 12:30、18:30 | 补充政策与行业 |
| 22:00 | 更新当日归档，周日含一周精选 |

任务按 UTC 配置，可能延迟或跳过。页面的“刷新快照”只下载上次发布的数据。想立即采集可打开 [更新记录](https://github.com/jody09474/PharmaLens/actions/workflows/update.yml)，点 Run workflow，选 main 和 all，再点绿色按钮。refresh 是采集与测试，deploy 是发布及线上回读。两项绿色表示流程通过，各来源成功与否还需看“每日研习 → 采集状态”。失效时点 Enable workflow，再手动运行。若出现 404，检查 [Pages 设置](https://github.com/jody09474/PharmaLens/settings/pages) 的 Source 是否为 GitHub Actions。写入被拒请检查 main 保护以及仓库的 Actions 权限，不要改成收费套餐。

2026-12-26 查阅 GitHub 官方说明。公开仓库标准运行器免费。Pages 站点上限 1 GB，带宽软限制 100 GB/月，部署限时 10 分钟。常规每小时 10 次构建的软限制不适用于自定义 Actions 构建。工作流只用 ubuntu-latest，部署制品保留 1 天，不启用额外付费服务。长达 60 天无仓库活动时定时工作流可能被自动停用。遇到限流或平台停服，已缓存的资料可供离线查阅，超过 36 小时未检查会提示快照可能过期。

- [Pages 可用方案](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
- [Pages 限额](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
- [Actions 计费](https://docs.github.com/en/billing/concepts/product-billing/github-actions)
- [定时触发说明](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)

## 信息来源与限制

国家医保局政策法规、官方解读、医保动态、英国 NICE 技术评估、openFDA 药品批准数据库、ClinicalTrials.gov 药物试验、BioPharma Dive RSS 和 PubMed E-utilities 及 EMA 新闻与人用药品评估两条 RSS 共 10 个入口启用定时采集。另有 4 个入口仅保留历史记录。FDA 新闻订阅和肿瘤及血液药品栏目在云端返回 404，礼来和渤健公告返回 403，暂停自动访问。状态页另列未接通来源。国家药监局与国家卫健委部分栏目返回 412，暂时只提供官网入口。未绕过访问限制。openFDA 从近期有变更的 100 份申请中抽取最多 18 条原始批准记录，按批准日排序，非完整审批清单。参见 [openFDA 条款](https://open.fda.gov/terms/)。FDA 公告不含所有审批，企业公告保留企业口径。试验首次公开日期和登记的开始日期含义不同。媒体报道需回查原始披露。

PubMed 以 23 种重点期刊的 ISSN、别名和专业词检索，每次最多取 90 个候选，另保留方法锚点。全文入口和开放数据许可分开判断。仅部分重点材料核对了原文或摘要，未核读的只列元数据。发布时间优先电子发表日期，缺少时使用刊期或入库时间，预排刊期可能在未来。术语和主题标签按规则匹配，可能误分或漏收。选题卡是待验证假设。PubMed 数据来源为美国国家医学图书馆，见 [NCBI 数据使用说明](https://www.ncbi.nlm.nih.gov/home/about/policies/)。网站不提供医学建议。

## 断网和维护

- 首次联网成功后缓存课程、站点文件和最近有效公共快照。断网可读站内内容，外部原文需要联网。联网后会自动检查更新。新版本安装后重新打开页面即可。若来源失败，保留过去内容并显示失败原因。请先备份个人数据，不要为刷新而直接清除浏览器存储。
- 手机网络加载慢可尝试切换 Wi-Fi 和移动数据，或在“每日研习 → 采集状态”打开对应官方网站。校园网和不同地区到 GitHub 的可达性并无保证。
- 本地启动需 Python 3.11 或更新版本。Windows 双击 start.cmd，其他系统运行 `python3 start.py`，会自动打开本机 8765 端口。直接打开源码 index.html 可读 60 条题录回退快照。运行 `python3 scripts/package.py` 生成 dist/PharmaLens.html，单文件包含当时的全部公开快照，不会自动采集。
- 手动运行 `python3 scripts/update.py all`，也可选 policy、industry、papers、news、archive。旧版 pubmed.py 和测试保留供兼容使用，新网站以 feed.json 为准。修改 scripts/sources.json 的末列可暂停单个来源，增加新站需增加解析、域名校验和测试。scripts/journals.txt 配置刊名、别名、ISSN。移除来源前需处理存量记录。可在工作流取消每小时补充资讯一行的注释，先确认访问规则和额度。
- feed.json 包含 schema、checked_at、updated_at、sources、items、today、archive、journals。items 通用字段为 id、kind、source、title、date、url、tags、added，扩展字段可缺省。每源保留最近 300 条，论文 1500 条，另保留教学锚点与最近 180 日归档引用，修订最多 6 次。历史全站检索仅覆盖保留范围。网站只部署白名单静态资源和两份公开 JSON。
- 测试用 `python3 -m unittest discover -s tests` 和 `node --test tests/lab.test.js`。另装有 Playwright 和 Chromium 的开发环境还可运行 `python3 tests/browser.py`、`python3 tests/upgrade.py`、`python3 tests/vtwo.py`。改界面后请更新 sw.js 的版本。公开仓库的 main 推送会触发部署，勿上传笔记、个人备份、密钥和限制再分发的全文。

## 本轮学习入口

- [连续学习路径](https://jody09474.github.io/PharmaLens/#path) 包含可直接学习的正式课程，未写条目不计入进度。
- [回归分析第一课](https://jody09474.github.io/PharmaLens/#item/unit6_16) 可连续读到两部费用模型。每课后可去实验、软件实操和解析题。
- [四策略模型英文精读](https://jody09474.github.io/PharmaLens/#papers/36112849) 可进入 [表 3 复算](https://jody09474.github.io/PharmaLens/#project/replication)。比较论文同期与作者修订代码，公开模型参数用于方法教学。
- [课程与题库清单](COURSES.md) · [进度](PROGRESS.md) · [测试记录](TEST_REPORT.md) · [下批具体任务](NEXT_TASKS.md)。
