# Semantic Reading 发布操作
仅用 semantic-reading 子目录创建 GitHub 仓库。不要选择上一级项目。源码可以公开查看，是否授权他人复制或改编原创部分由作者另行决定。第三方依赖分别遵循各自许可，模型限非商业使用。
1. GitHub Desktop → File → Add local repository → 选择 semantic-reading。确认 Changes 没有论文、个人配置和 dist。填写首次提交说明，Commit to main。点击 Publish repository，名称 semantic-reading。先保留私有，核对内容、依赖许可和作者信息后再公开。公开仓库后其他用户才能匿名下载和更新。
2. GitHub 网页 → Actions → Publish Semantic Reading → Run workflow，选择 main。只在准备公开发布时运行。它会读取 manifest.json 中的版本并创建正式 Release，包含 Semantic-Reading.xpi 和 updates.json。不要另建空 Release，不要覆盖同版本。不要把离线样包传到正式发布页。
3. 访客进入仓库 → Releases → 最新版本 → Assets → Semantic-Reading.xpi。也可分享 https://github.com/用户名/semantic-reading/releases/latest/download/Semantic-Reading.xpi 。首次从离线版换到在线版时请手动安装正式 XPI。旧版 0.3.0 使用不同 ID，请先禁用该版本。
4. 新版 Zotero 上先用独立配置验收，检查渲染、翻页、双击、拖选、原生高亮、重启回读、卸载。通过后调整 manifest.json 的 strict_max_version 到实际验证的版本系列，并递增 version（例如 0.3.2）。提交并推送，再次运行工作流。保持插件 ID、仓库路径和两个发布资产名稳定。
5. 上线后用另一台机器下载，检查 updates.json 链接、散列和从上一版的更新。若发现问题，修复后发布更高版本。不要仅为消除兼容警告而提高版本上限。
6. 收录申请 https://github.com/zotero-chinese/zotero-plugins/issues/new/choose 。填写仓库、下载页、用途、Windows x64、实测 Zotero 版本、免费范围、源码许可和模型的非商业限制。
