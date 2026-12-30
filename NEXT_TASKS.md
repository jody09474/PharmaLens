# 下一批任务

- 当前批次到 60 节。优先按目录补齐 1_10 至 1_13，5_7 至 5_9 及 5_16，6_12 至 6_15。开发前排除已入库课程。
- 接着衔接微观经济学、卫生经济学与药事管理，补齐术语和软件训练。为每节新课核查原文、配 10 道独立解析题、核查数值题和实验。逐课保留核验范围和真实核验日期。
- 用 node scripts/build.cjs 生成模块和课程账本，再执行 node --test tests/lab.test.js、python3 -m unittest discover -s tests、python3 tests/vthree.py 及其余浏览器回归。
- 检查 GitHub Pages 最新运行、手机升级、旧数据兼容及断网恢复。未完成课程严禁计为已交付。
