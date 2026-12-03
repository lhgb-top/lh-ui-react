---
'@lh-ui/react': minor
---

新增 Timeline 时间线组件（`LhTimeline` + `LhTimelineItem`）：纵向事件流，语义 `<ol>` 列表；`mode="alternate"` 左右交替布局、`type` 语义着色圆点、`hollow` 空心节点；消费 `@lh-ui/share/core/timeline` 纯逻辑（容器 / 条目类名、交替侧计算）；plus 的 #default / #timestamp / #dot 三个插槽分别合并为 `children` / `timestamp` / `dot`（ReactNode props），索引与末项标记由父组件 `cloneElement` 同步注入（替代 plus 的 setup 注册，首帧即正确）；API 与 `@lh-ui/vue3` 的 `LhTimeline` 同名同义；附九语言文档与单测。
