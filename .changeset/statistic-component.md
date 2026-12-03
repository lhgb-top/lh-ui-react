---
'@lh-ui/react': minor
---

# 新增 Statistic 统计数值组件

对齐 lh-ui-plus 的 `LhStatistic`，消费 `@lh-ui/share` 的 `core/statistic` 纯函数：

- props 与 plus 同名同义：`value`（数值或超大数字符串）、`title`、`prefix`、`suffix`、
  `precision`（小数精度，内部经 `safePrecision` 净化）、`separator`（千位分隔符，默认 `,`，空串关闭分组）
- React 无插槽：plus 的 `#title` / `#prefix` / `#suffix` 合并为同名 ReactNode props
- 类名与 plus 模板一致：`lh-statistic` / `lh-statistic__title` / `__content` / `__prefix`
  / `__value` / `__suffix`，数值元素带 `aria-live="polite"`
- 超大数字符串走 share 的全字符串格式化路径，精度与千位分组不丢失
- 随附 docs demo + 九语言 demo 文案、九份组件文档（根中文 + 八语种译本）、
  侧边栏「基础组件」分组（badge 之后）与组件单测
