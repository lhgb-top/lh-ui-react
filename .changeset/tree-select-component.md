---
'@lh-ui/react': minor
---

新增 TreeSelect 树形选择器：下拉触发器 + LhTree 面板组合（share core 无 tree-select 模块，按 plus / vue2 的组合方式实现，展开 / 勾选联动经 LhTree 的受控键组接口消费 core/tree 纯函数）；单选返回 `string`、多选（勾选框，父子级联、禁用子树跳过）返回 `string[]`，回显按「、」连接；面板定位走 useLhPopper、显隐走 useTransition（lh-fade-in 过渡类），`teleported` 控制是否挂到 body；行为取 vue2 修正为准——多选勾选态从 value 受控回灌（面板重开不丢勾选）、非叶子节点首次点击只展开不选中；plus 的 `modelValue` / `update:modelValue` 对应 `value` / `onChange`，ref 补齐 `open()` / `close()` / `toggle()` / `clear()`（对齐本库 LhSelect 惯例）；附九语言文档、demo 与单测。
