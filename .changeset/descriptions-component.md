---
'@lh-ui/react': minor
---

# 新增 Descriptions 描述列表组件

对齐 lh-ui-plus 的 `LhDescriptions`，消费 `@lh-ui/share` 的 `core/descriptions` 纯函数：

- plus 的 `items` 数据数组 + per-item 作用域插槽在 React 特化为 `LhDescriptionsItem`
  子组件形态：`label`（同 plus 的 label）、`span`（同 plus 的 span）、children
  （合并 plus 的 items[].value 与 `item-*` 作用域插槽）；`#title` 具名插槽合并为
  ReactNode 类型的 `title` prop
- 分行走 share core 的 `buildDescriptionRows`（span 缺省 1 / 非法按 1 / 超剩余列宽钳制 /
  满行换行 / 末行 filler 补位），与 plus 完全同源；类名经 `getDescriptionsClassNames`
  输出 `lh-descriptions`（border 追加 `--border`）
- 类名与 plus 模板一致：`lh-descriptions__header` / `__body` / `__row` / `__label` /
  `__content` / `__filler`，语义化 dl / dt/dd 结构，filler 带 `aria-hidden`
- 条目经 `React.Children` 收集（Fragment / 条件渲染可拍平，非条目子元素忽略）；
  `LhDescriptionsItem` 为描述符组件，自身不渲染 DOM
- 随附 docs demo + 九语言 demo 文案、九份组件文档（根中文 + 八语种译本）、
  侧边栏「基础组件」分组（statistic 之后）与组件单测
