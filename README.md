<p align="center"><img src="docs/logo.svg" width="84" alt="Semantic Reading"></p>
<h1 align="center">Semantic Reading</h1>
<p align="center">Read English papers in meaningful phrases, right on the original PDF page in Zotero.</p>
<p align="center"><a href="https://github.com/harper-zh/semantic-reading/releases/latest/download/Semantic-Reading.xpi"><strong>Download for Windows x64</strong></a> · <a href="README.zh-CN.md">简体中文</a> · <a href="https://github.com/harper-zh/semantic-reading/releases">Releases</a> · <a href="https://github.com/harper-zh/semantic-reading/issues">Feedback</a></p>
<p align="center">Zotero 7.0.32 – 10.0.x · Offline English parsing · Free for non-commercial use</p>

## One paragraph, three ways to read it

These screenshots show the same sample PDF in Zotero 10.0.11. Try the first sentence. What did the researchers find, and what qualification did they add?

Use ⚙ in the lower-right panel to change the two Phrase colors and four Syntax colors. Text-only color is the default for dark text on light pages. Choose the background style to match the screenshots below. Preferences are saved in the local Zotero profile.

**Original** · Read the page with all visual aids turned off.

![Original PDF text beginning with Although the sample is small](docs/original.png)

**Phrase** · Follow the alternating mint and amber groups. Click one to select it for annotation.

![Phrase mode separates Although, the sample is small, and the main clause](docs/phrase.png)

**Syntax** · Start with “the researchers found a clear difference” in dark text. The teal clause qualifies that finding, and the orange “Although” signals the contrast. Supporting details appear in gray.

![Syntax mode emphasizes the main clause and marks Although in orange](docs/syntax.png)

## Install

1. [Download Semantic-Reading.xpi](https://github.com/harper-zh/semantic-reading/releases/latest/download/Semantic-Reading.xpi). If your browser tries to install it, right-click the link and choose **Save link as**.
2. In Zotero, open **Tools → Plugins**, drag the XPI into the window and confirm. If you tried the older prototype with a different plugin ID, disable it first.
3. Open an English PDF with selectable text. **Phrase** starts automatically. The lower-right panel shows the current page and analysis progress. Select **Original** to hide reading aids or **Syntax** for grammar cues.

The plugin includes a Windows runtime and model. No separate Python installation, API key or account is required. Zotero can check for updates from GitHub Releases. Only install plugins from sources you trust.

## Select and annotate

| Gesture | Result |
| --- | --- |
| Click a phrase | Open Zotero’s selection toolbar. With the highlighter active, mark the phrase immediately. |
| Double-click | Select the detected sentence on this page. |
| Shift + click | Extend the selection across several phrases on the same page. |
| Drag | Select text as usual. |
| Click ↻ | Analyze the current page again. |

Click a saved highlight to add a comment in Zotero. Switching to Original removes the reading aids and keeps your annotations.

## Privacy and limits

Page text and coordinates go to the bundled local parser. Analysis works offline. Recent results are cached in memory for up to 12 pages per reader. Zotero’s own sync and plugin update settings still apply.

Tested on **Windows x64 with Zotero 7.0.32, 8.0, 9.0, 10.0.11 and 10.0.12**. Scanned pages need OCR. Reset page rotation before reading. Equations, multiple columns and sentences that cross pages can confuse the parser. The visual cues are estimates. The plugin uses internal reader APIs, so new Zotero versions need testing.

[Report an issue](https://github.com/harper-zh/semantic-reading/issues/new) with the Zotero and plugin versions, what you clicked, and what happened. Use a short example you can share publicly. Omit private papers and notes.

## Terms and components

Source is available for inspection. The original project code is rights-reserved. Official builds are free for non-commercial use. See [Terms](TERMS.md) for restrictions and third-party licenses.

- Python 3.12.10 embeddable runtime · [license](runtime/LICENSE.txt)
- UDPipe 1.4.0.1 · [MPL 2.0](runtime/UDPipe-LICENSE.txt) · [source](https://pypi.org/project/ufal.udpipe/1.4.0.1/#files)
- Unmodified [English EWT UD 2.5 model](https://ufal.mff.cuni.cz/udpipe/1/models) (191206), ÚFAL, Charles University · CC BY-NC-SA. Straka and Straková (2017), *Tokenizing, POS Tagging, Lemmatizing and Parsing UD 2.0 with UDPipe*.

To remove the plugin, use **Tools → Plugins**. After closing Zotero, you can remove the corresponding versioned `semantic-reading-<version>` runtime folder inside your Zotero profile. Keep the profile itself.
