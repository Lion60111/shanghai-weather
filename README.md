# 看上海近十万小时天气记录，等一个有空的晴天

连续排版版。章内连续滚动，章末翻页。完整解压后用 VS Code 的“文件 → 打开文件夹”选择 Shanghai-Sunny 即可。无需 npm 或编译。

## 预览

双击 index.html 用浏览器打开。修改后按 Ctrl+S 保存，再刷新浏览器。若装有 Live Server 扩展，也可以右键 index.html 选择 Open with Live Server。

## 修改位置

- index.html 包含章节正文和图表容器。按 Ctrl+F 搜索原句。文件末尾有很长的封面图片编码，请保留。
- pages.css 控制连续排版、各章配色和页尾。style.css 管理封面、年假单和基础样式，chart.css 管理图表样式。
- pages.js 管理章节切换和页尾预告。修改章名时同步检查 index.html 的目录。
- app.js 管理日历、年假和交互文案。data.js 和 runtime.js 包含数据与绘图逻辑。修改数字前请核对来源和统计口径。
- echarts.min.js 为图表库，请保留库文件和授权说明。

用 Ctrl+Shift+F 可跨文件搜索文字。测试时从序幕选择年假，再逐章翻到尾声检查初选结果。直接在网址末尾添加 #three 可以预览第三章。

本地保存不会更新公开链接。发布时请保持网页文件的相对路径，并将 index.html 放在网站根目录。
