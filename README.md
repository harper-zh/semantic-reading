# Semantic Reading · Windows x64
适用于 Zotero 10 桌面版，已在 10.0.11 测试。非商业阅读试用版。

## 使用许可
本项目公开源码供查看，原创部分保留所有权利。个人及机构可免费安装官方版本用于非商业阅读。未经授权请勿将原创部分用于收费产品、转售或再分发。第三方组件分别遵循原有许可。详见 [使用条款](TERMS.md)。

[下载 Windows 插件](https://github.com/harper-zh/semantic-reading/releases/latest/download/Semantic-Reading.xpi) · [使用条款](TERMS.md)

## 安装
1. 如果拿到的是 ZIP，请先解压。打开日常 Zotero，选择「工具 → 插件」，将 Semantic-Reading.xpi 拖入插件窗口并确认安装。
2. 打开带文字层的英文 PDF。右下角显示「原文 / Phrase / Syntax」及本页进度。若已打开的标签没有变化，请重开标签或重启 Zotero。
3. 首次加载会把模型与 Windows 运行时解压至当前 Zotero 配置目录的 semantic-reading-版本号 文件夹。无需另装 Python、申请 API 密钥或上传论文。仅从信任的来源安装，本插件会启动自带的本地可执行程序。

## 阅读
Phrase 用交替底色划分意群。Syntax 区分主干、从句、修饰成分和逻辑词。默认使用 Phrase，选原文可关闭辅助显示。翻页按需解析，↻ 重试。
单击意群、双击本页句子、Shift 连选。普通选择工具可唤出原生工具栏，使用高亮笔时会直接创建真实批注。批注与同步沿用当前 Zotero 设置。旧测试库的笔记不会随安装自动迁移。
扫描件请先 OCR。旋转页面请恢复原方向。公式、多栏和跨页句子可能误分。使用内部阅读接口，升级 Zotero 后可能需要新版插件。

## 更新和移除
从 GitHub Releases 安装的正式版通过 Zotero 检查更新。离线试装版需手动升级。在「工具 → 插件」中禁用或移除。退出 Zotero 后可删除配置目录下仅属于本版本的 semantic-reading-版本号 运行时目录。请勿删除配置目录本身。移除插件不会清除原生批注。

## 第三方组件
Python 3.12.10 Windows embeddable distribution，许可见 runtime/LICENSE.txt。
UDPipe 1.4.0.1，ÚFAL，MPL 2.0，许可见 runtime/UDPipe-LICENSE.txt，源码 https://github.com/ufal/udpipe
English EWT UD 2.5 模型（191206），ÚFAL, Charles University，未修改。CC BY-NC-SA，仅限非商业使用。模型与许可 https://ufal.mff.cuni.cz/udpipe/1/models
Straka and Straková (2017), Tokenizing, POS Tagging, Lemmatizing and Parsing UD 2.0 with UDPipe.
