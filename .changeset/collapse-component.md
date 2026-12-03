---
'@lh-ui/react': minor
---

新增 Collapse 折叠面板组件（`LhCollapse` + `LhCollapseItem`，对齐 `@lh-ui/vue3` 的同名组件）：消费 `@lh-ui/share/core/collapse` 纯逻辑（`normalizeActiveKeys` 归一激活键、`toggleCollapseKey` 切换展开态、`getCollapseItemClassNames` 面板类名）；受控 / 非受控双模式（plus 的 `modelValue` v-model 映射为 `value` / `defaultValue` / `onChange` 三件套），`accordion` 手风琴单开（再次点击允许零开），`disabled` 禁用项原生移出交互；plus 的 `#title` 插槽合并为 ReactNode 类型的 `title` prop。展开动画复用 share 样式源的 `grid-template-rows: 0fr/1fr` 过渡（无 JS 测高，尊重 `prefers-reduced-motion`），React 层只切换类名；aria 对齐 APG accordion pattern（`aria-expanded` / `aria-controls` / `role="region"` / `aria-labelledby`）。附九语言文档与单测。
