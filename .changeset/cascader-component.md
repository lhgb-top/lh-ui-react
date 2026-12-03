---
'@lh-ui/react': minor
---

新增 Cascader 级联选择器：消费 `@lh-ui/share/core/cascader` 纯逻辑（列展开、路径解析、搜索过滤、aria 属性包），面板定位复用本仓 useLhPopper（溢出翻转，替代 plus 的手写 fixed 坐标）；支持单选 / 多选、checkStrictly 任意级选中、emitPath 路径回显、showAllLevels / separator 展示控制、filterable 搜索、itemConfig 字段别名与 roving tabindex 键盘导航；plus 的 `modelValue` / `@change` 对应 `value` / `onChange`，API 与 `@lh-ui/vue3` 的 `LhCascader` 同名同义；附九语言文档与单测。
