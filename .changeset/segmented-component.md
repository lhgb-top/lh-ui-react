---
'@lh-ui/react': minor
---

新增 Segmented 分段选择器组件（对齐 lh-ui-plus 的 `LhSegmented`）：消费 `@lh-ui/share/core/segmented` 纯逻辑（`normalizeSegmentedOptions` 选项规范化、`getSegmentedClassNames` 类名计算）；受控 / 非受控双模式（plus 的 `modelValue` v-model 映射为 `value` / `defaultValue` / `onChange` 三件套），`options` 支持字符串快捷写法与 `{ label, value, disabled }` 对象，`disabled` 整组禁用、单项 `disabled` 原生禁用，`block` 撑满容器；键盘方向键四向移动与 plus 逐键对齐（`ArrowRight` / `ArrowDown` 前进、`ArrowLeft` / `ArrowUp` 后退，跳过禁用项、首尾循环，复用 core 的 `getNextListIndex`）；无障碍与 plus 一致（根 `role="radiogroup"`、选项 `role="radio"` + `aria-checked`，roving tabindex 选中项 / 首个启用项持有焦点位）。附九语言文档与单测。
