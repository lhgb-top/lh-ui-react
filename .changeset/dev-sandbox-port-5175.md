---
'@lh-ui/react': patch
---

# dev 沙箱端口让开 share 文档站

dev 沙箱（`dev/vite.config.ts`）端口 5180 → **5175**：share 文档站固定占 5180，
两者同时启动会互抢。调整后家族端口表为：沙箱组 plus 5173 / vue2 5174 / react 5175 /
uniapp-h5 5176，文档站组 5177-5187。仅 dev 体验调整，不影响构建产物。
