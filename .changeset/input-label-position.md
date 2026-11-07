---
'@lh-ui/react': minor
---

# Input 新增 labelPosition / labelWidth，Form labelPosition 支持 bottom

Input 新增两个 label 相关 prop：

- `labelPosition`（`'float' | 'top' | 'left' | 'right' | 'bottom'`，默认 `'float'`）：label 从单一浮动形态扩展为五档位置。float 为浮动标签（聚焦 / 有值浮到左上缺口，有值失焦不回落）；top / bottom 为静态上下；left / right 与控件同行内联。
- `labelWidth`（`string | number`，仅 left / right 位置生效）：label 定宽，数字按 px、字符串原样。

同时 Form 的 `labelPosition` 类型扩为 `'left' | 'right' | 'top' | 'bottom'`，新增 bottom 档（label 位于控件下方），left / right 沿 Element Plus 口径 = 控件左侧 label 的文字对齐方式。

同步补齐 label-position demo 与九语言文档（input / form Props 表 + label 位置示例）。
