---
'@lh-ui/react': minor
---

新增 Affix 固钉组件：滚动吸顶 / 吸底（`offsetBottom` 优先于 `offsetTop`），IntersectionObserver 检测占位越界（无 IO 环境自动回退 scroll 监听），固定态以占位元素撑高防布局跳动；消费 `@lh-ui/share/core/affix` 纯逻辑（固定态判定、偏移与类名计算）；plus 的 `@change` 对应 `onChange`，默认插槽合并为 `children`，API 与 `@lh-ui/vue3` 的 `LhAffix` 同名同义；附九语言文档与单测。
