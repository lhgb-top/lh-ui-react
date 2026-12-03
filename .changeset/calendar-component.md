---
'@lh-ui/react': minor
---

新增 Calendar 日历面板组件：消费 `@lh-ui/share/core/calendar` 纯函数（月网格生成走 date-picker 的 `generateCalendarDays`，含前后月补位与 today 判定；月份平移、范围钳制、range 起止归一、多选增删排序均复用 core），受控 / 非受控双模（React 惯用命名 `value` / `defaultValue` / `onChange`，对应 plus 的 `modelValue` / `update:modelValue`），`selection` 支持 single / range / multiple 三种模式，`range` 可选范围约束外原生禁用，`mode="input"` 折叠为 combobox 触发输入框（点击外部收起、`closeOnSelect` 控制选中后自动收起），`panels` 多月面板并排；键盘网格导航（方向键 ±1 / ±7 天、Home / End 行首尾、PageUp / PageDown 翻月，落点立即选中）与 roving tabindex 对齐 APG grid pattern；plus 的 `#header` / `#cell` 作用域插槽对应 `renderHeader` / `renderCell` 渲染函数，月名 / 周名文案走语言包 `datepicker.months`（tm 数组）/ `datepicker.weeks`；API 与 `@lh-ui/vue3` 的 `LhCalendar` 同名同义；附九语言文档、demo 与单测。
