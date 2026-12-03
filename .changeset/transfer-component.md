---
'@lh-ui/react': minor
---

新增 Transfer 穿梭框组件（对齐 lh-ui-plus 的 `LhTransfer`）：消费 `@lh-ui/share/core/transfer` 纯逻辑（`partitionTransferData` 分区、`moveTransferKeys` 迁移、`toggleTransferCheckAll` 全选、`getTransferCheckAllState` 半选判定、`filterTransferItems` 搜索过滤）；受控 / 非受控双模式（plus 的 `modelValue` v-model 映射为 `value` / `defaultValue` / `onChange` 三件套，值语义与 plus 一致——value 为左侧（源）保留的键列表），`onChange` 回传新源侧键列表与迁移方向（`left-to-right` / `right-to-left`），迁移后自动清空勾选；双栏均为 `role="listbox"` + `aria-multiselectable`（APG listbox pattern），头部全选框支持 `indeterminate` 半选态，面板内搜索框按大小写不敏感过滤，`label` 缺失时按 core 契约回退显示 `key`；键盘逐键对齐 plus（上下键在过滤后列表内移动并跳过禁用项、`Enter` / `Space` 勾选、左右键跨栏跳焦、`Escape` 重置回锚点，roving tabindex 焦点锚定最近勾选项、锚点禁用时回落首个可用项）；类名 BEM 与 plus 同名（`lh-transfer` / `lh-transfer-panel__*` / `lh-transfer__button`），样式由 `@lh-ui/share/styles/transfer` 单一来源提供。附九语言文档、demo 文案与单测。
