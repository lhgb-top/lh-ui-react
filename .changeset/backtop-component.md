---
'@lh-ui/react': minor
---

新增 Backtop 返回顶部组件：滚动超过 `visibilityHeight` 阈值出现、点击回顶（平滑滚动走原生 `scrollTo({ behavior: 'smooth' })`，`prefers-reduced-motion` 自动降级），消费 `@lh-ui/share/core/backtop` 纯逻辑（可见性判定、滚动目标解析、类名计算）；`onScrollend` 原生 scrollend 事件优先、旧浏览器退回 scroll + 150ms 防抖；plus 的 `#default` 插槽合并为 `children`，API 与 `@lh-ui/vue3` 的 `LhBackTop` 同名同义；附九语言文档与单测。
