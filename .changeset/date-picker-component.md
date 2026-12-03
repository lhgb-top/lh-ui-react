---
'@lh-ui/react': minor
---

新增 DatePicker 日期选择器组件（`LhDatePicker`，对齐 `@lh-ui/vue3` 的 `LhDatePicker`）：消费 `@lh-ui/share/core/date-picker` 纯函数（`generateCalendarDays` / `generateMonths` / `generateYears` 出日历与月份、年份网格，`formatDate` 展示格式化，`isDateDisabled` 禁用判定，`getDatePickerTriggerAria` / `getDatePickerPanelAria` 无障碍属性包）。`modelValue` / `update:modelValue` 映射为 `value` / `defaultValue` / `onChange` 三件套；date / month / year 三类面板视图与 plus 逐条对齐（点标题逐级下钻、相邻月填充格跳月、今天 / 确定快捷操作、数组区间值确认不覆盖）；键盘对齐 plus：触发器 Enter / Space / 方向键打开，日期网格方向键移动（横向溢出翻月）、PageUp / PageDown 翻月保列位、roving tabindex，月份 / 年份网格循环移动；`mode` 的 datetime / range 沿用 plus 现状（专属 UI 未实现，行为等同 date）。定位复用 `useLhPopper`（差异：plus 手写 fixed 定位无翻转），面板 teleport 到 body，过渡类名与 share 样式源 `lh-fade-in-*` 一致。附九语言文档与单测。
