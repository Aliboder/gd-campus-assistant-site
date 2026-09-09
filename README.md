# 袁同学课表 · 官网

> 本仓库是**发布目标**，不是源码仓库。请勿直接改这里的 `index.html`。

- 🌐 线上地址：**https://aliboder.github.io/gd-campus-assistant-site/**
- 📦 源码在私有主仓库 `Aliboder/gd-campus-assistant` 的 `website/` 目录
- 🔄 更新方式：在私有主仓库执行 `node tools/sync-site.js`，它会复制 `website/index.html` 到本仓库并推送，Actions 自动重新部署

## 部署方式

与 [EasyTool](https://github.com/Aliboder/EasyTool) 一致：GitHub Actions + 官方 Pages 部署。

```
push main → .github/workflows/deploy-website.yml
          → 收集 index.html / qrcode.png / assets 到 _site
          → actions/upload-pages-artifact@v3
          → actions/deploy-pages@v4
```

Pages 来源设置为 **GitHub Actions**（`build_type: workflow`），每次推送约 1 分钟生效。

> ⚠️ 主仓库是私有仓库，而 GitHub 免费账号**不支持给私有仓库开启 Pages**，所以官网单独放在这个公开仓库里。
