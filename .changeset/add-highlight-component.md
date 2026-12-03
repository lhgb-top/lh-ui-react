---
'@lh-ui/react': minor
---

新增 `LhHighlight` 高亮组件（新组件族批次 2）：`splitByKeywords` 关键词切分
（大小写归一默认 / caseSensitive、重叠词最长匹配、正则元字符转义），命中段渲染为
原生 `<mark class="lh-highlight__mark">`；支持 `highlightClass` /
`highlightStyle` 透传、`maxLength` 截断追加 `…`、`renderMark` 自定义命中段渲染
（替代默认 mark）、`highlightLabel` 无障碍标签与 `sx`。切分与类名逻辑全部消费
`@lh-ui/share/core/highlight` 纯函数，样式来自 share 唯一样式源
（`lh-highlight` / `__mark` / `--plain`）。【StrictMode 纪律】纯视图化组件，
派生值一律 useMemo 稳定返回；`highlightStyle` 样式字符串经 RefCallback 写
cssText（React 18/19 style prop 只吃对象）。含 13 项组件测试 + demo + docs 主页 +
八语言 i18n 镜像 + 侧边栏条目 + 样式注入 + registry 登记。
