# 日常维护

推送到 main 后，GitHub Actions 在 Windows 上测试并发布最新提交。其他分支只测试。版本号由 manifest.json 的三段基础版本和工作流运行序号组成，例如 0.3.1.2，序号可能跳跃。不要删除重建工作流或降低基础版本。重复运行同一任务不会覆盖已发布版本。

第一次运行后检查 Actions 和 Releases。若仓库私有，未获授权的用户不能下载，普通 Zotero 也不能自动拉取私有发布。公开仓库会同时公开源码，改变可见性前请核对条款和第三方许可。切勿把个人令牌写进插件。

用户安装 Semantic-Reading.xpi。updates.json 供 Zotero 读取。旧离线版需手动安装一次正式版。只分享 Release 链接，不分享整个工作目录。
Zotero 升级后需独立验证真实客户端，确认兼容再调整 manifest.json，流水线不自动提高兼容上限。
