---
'@lh-ui/react': minor
---

新增 `LhEllipsis` 组件：多行 CSS line-clamp（`--lh-ellipsis-rows` 变量）+ middle 位置 JS 截断（`truncateMiddle`），支持 expandable 展开/收起（受控/非受控）、自定义 actionText、aria 无障碍标签与键盘操作（Enter / Space）。截断与状态逻辑消费 `@lh-ui/share/core/ellipsis` 纯函数，样式来自 share 唯一样式源。含 docs 主页 + 八语言镜像 + registry spec。
