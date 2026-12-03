---
'@lh-ui/react': minor
---

新增 Anchor 锚点组件：`items` 数据驱动（支持 `children` 子级、深度优先扁平化渲染），scroll + resize 监听实现滚动联动高亮（镜像 ref 读最新数据与回调，cleanup 完整摘除监听），点击平滑滚动走原生 `scrollIntoView`（`prefers-reduced-motion` 自动降级、点击先抛 `onLinkClick` 再跳转）；消费 `@lh-ui/share/core/anchor` 纯逻辑（扁平化、激活判定、类名计算）；plus 的 `@change` 对应 `onChange`、`@click`（锚点链接点击）对应 `onLinkClick`，API 与 `@lh-ui/vue3` 的 `LhAnchor` 同名同义；附九语言文档、demo 与单测。
