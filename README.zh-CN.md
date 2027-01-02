<p align="center"><img src="docs/logo.svg" width="84" alt="Semantic Reading"></p>
<h1 align="center">Semantic Reading · 语义阅读</h1>
<p align="center">在 Zotero 的 PDF 原页上，按意群读英文，顺着句法找主干。</p>
<p align="center"><a href="https://github.com/harper-zh/semantic-reading/releases/latest/download/Semantic-Reading.xpi"><strong>下载 Windows x64 插件</strong></a> · <a href="README.md">English</a> · <a href="https://github.com/harper-zh/semantic-reading/releases">版本记录</a> · <a href="https://github.com/harper-zh/semantic-reading/issues">反馈问题</a></p>
<p align="center">Zotero 7.0.32 – 10.0.x · 本地离线解析英文 · 非商业使用免费</p>

## 同一段话，三种读法

下面是同一份示例 PDF 在 Zotero 10.0.11 中的实际截图。试着读第一句，先找出研究者的发现，再看看这项发现有什么限制。

点击右下角 ⚙，可分别设置 Phrase 的两种交替字色和 Syntax 的四种句法字色。默认「仅字色」适合浅底深色文字。选择「底色」可切回下图样式。设置保存在本机 Zotero 配置中。

**Original 原文** · 关闭辅助颜色，保留原有版面。

![原文模式，第一句以 Although 开头](docs/original.png)

**Phrase 意群** · 顺着薄荷绿和杏色读。第一句被分成三个部分，点击任一意群即可选中。

![意群模式将第一句拆成逻辑词、让步从句和主句](docs/phrase.png)

**Syntax 句法** · 先读深色主干“研究者发现了明显差异”，再看青色从句“样本较小”。橙色的 Although 提示让步关系，灰色用于修饰成分。

![句法模式突出研究发现，并用橙色标出 Although](docs/syntax.png)

## 安装与使用

1. [下载 Semantic-Reading.xpi](https://github.com/harper-zh/semantic-reading/releases/latest/download/Semantic-Reading.xpi)。如果浏览器试图自行安装，右键选择「链接另存为」。
2. 在 Zotero 中打开「工具 → 插件」，将 XPI 拖入窗口并确认安装。若装过不同插件 ID 的早期原型，请先禁用旧版。
3. 打开一份能选中文字的英文 PDF。默认进入 Phrase，右下角显示当前页和进度。翻页自动解析，可随时切换模式或点 ↻ 重试。

安装包自带 Windows 运行时和模型，无需安装 Python、申请 API 密钥或注册账号。Zotero 可通过 GitHub Releases 检查更新。请仅安装来源可信的插件。

| 操作 | 效果 |
| --- | --- |
| 单击意群 | 打开 Zotero 原生选择工具栏。使用高亮笔时直接标记。 |
| 双击 | 选中当前页识别出的句子。 |
| Shift + 单击 | 在同页连续选取多个意群。 |
| 拖动鼠标 | 按平时习惯自由选词。 |

点击已有高亮，可在 Zotero 中添加评论。切换回原文时，辅助色消失，自己做的批注仍然保留。

## 隐私与适用范围

插件把当前页文字和坐标交给本机解析程序，离线即可分析。每个阅读器在内存中缓存最近 12 页的结果。Zotero 自身的同步和插件更新仍按你的设置运行。

已在 Windows x64 与 Zotero 7.0.32、8.0、9.0、10.0.11、10.0.12 上测试。扫描件请先 OCR，旋转页面请先恢复原方向。公式、多栏和跨页长句可能分错，句法提示仅供参考。插件依赖阅读器内部接口，升级 Zotero 后可能需要适配。

[提交反馈](https://github.com/harper-zh/semantic-reading/issues/new)时，请注明 Zotero 版本、插件版本、操作步骤和实际结果。请用可公开的短例句，避免上传私人论文或笔记。

## 使用许可与卸载

源码公开供查看，原创部分保留权利。官方版本允许免费用于非商业用途。详见[使用条款](TERMS.md)和[第三方组件说明](README.md#terms-and-components)。

在「工具 → 插件」中可禁用或移除插件。退出 Zotero 后，可删除配置目录内对应版本的 `semantic-reading-版本号` 运行时文件夹。请保留配置目录本身。
