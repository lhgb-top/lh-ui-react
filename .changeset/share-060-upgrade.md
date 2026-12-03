---
'@lh-ui/react': patch
---

升级 `@lh-ui/share` 至 ^0.6.0——消费 share 0.6.0 新增的 core 子路径；同时移除 pnpm-workspace.yaml 里的 `link:../lh-ui-share` override（CI 单仓 clone 找不到该路径导致 install 必挂，本地联动本就由 vite alias + 存在性守卫兜底）
