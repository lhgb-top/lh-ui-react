---
'@lh-ui/react': minor
---

新增 InputNumber 计数器组件：仅输入数字，支持范围限制（min / max 钳制）、步长（step / stepStrictly 步长网格吸附）与精度（precision 取整）控制，上下按钮与键盘方向键步进，受控 / 非受控走 value / defaultValue / onChange（null 表示空值）；消费 `@lh-ui/share/core/input-number` 纯逻辑（incrementValue / decrementValue / clampValue / safePrecision / getInputNumberAria），并接上 core 的 `role="spinbutton"` 值域语义，API 与 `@lh-ui/vue3` 的 `LhInputNumber` 同名同义；附九语言文档与单测。
